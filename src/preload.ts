import { contextBridge, ipcRenderer } from "electron";
import { gdjs } from "./gdjs.js";

let sep = "/";
let documents_path = "~/Documents";
let home_path = "~";
let temp_path = "tmp/Wishgranter";
let is_packaged = false;
const cached_files: Map<string, string> = new Map<string, string>();

async function getPaths() {
    is_packaged = (await ipcRenderer.invoke("isPackaged")) as boolean;
    documents_path =
        (await (ipcRenderer.invoke("getPath", "documents") as Promise<
            string | undefined
        >)) ?? documents_path;
    temp_path =
        (await (ipcRenderer.invoke("getPath", "temp") as Promise<
            string | undefined
        >)) ?? temp_path;
    home_path =
        (await (ipcRenderer.invoke("getPath", "home") as Promise<
            string | undefined
        >)) ?? home_path;
    sep =
        (await (ipcRenderer.invoke("sep") as Promise<string | undefined>)) ??
        sep;

    const paths_to_check_in_hdc: string[] = [
        "",
        "config.json",
        "unlocks.json",
        "flagships.json",
        "run_save.json",
        "run_save_mod.json",
        "run_save_lp.json",
    ];
    for (const path of paths_to_check_in_hdc.map(
        (value) => home_path + sep + "HDC" + sep + value,
    )) {
        void ipcRenderer.invoke("readFileSync", path).then((data: unknown) => {
            if (data != "undefined")
                cached_files.getOrInsert(path, data as string);
        });
    }
}

getPaths().catch((err: unknown) => {
    console.error(err);
});

export type RemoteReplace = typeof remote_replace;

const remote_replace = {
    getCurrentWindow: () => {
        return {
            focus: (): void => void ipcRenderer.invoke("focus"),
            setFullScreen: (set_fullscreen: boolean): void =>
                void ipcRenderer.invoke("setFullScreen", set_fullscreen),
            setContentSize: (width: number, height: number): void =>
                void ipcRenderer.invoke("setContentSize", width, height),
            close: (): void => void ipcRenderer.invoke("close"),
            setResizable: (resizable: boolean): void =>
                void ipcRenderer.invoke("setResizable", resizable),
            setFullScreenable: (fullscreenable: boolean): void =>
                void ipcRenderer.invoke("setFullScreenable", fullscreenable),
        };
    },
    app: {
        getPath: (path_flag: "documents" | "home" | "temp") => {
            switch (path_flag) {
                case "documents":
                    return documents_path;
                case "home":
                    return home_path;
                case "temp":
                    return temp_path;
            }
        },
        isPackaged: () => is_packaged,
    },
    path: {
        sep() {
            return sep;
        },
        join: (...file_names: string[]) =>
            file_names.reduce(
                (file_path, file_name) => `${file_path}${sep}${file_name}`,
            ),
    },
    fs: {
        existsSync: (file: string) => cached_files.has(file),
        unlinkSync: (file: string) => {
            void ipcRenderer.invoke("unlinkSync", file);
        },
        writeFileSync: (file: string, data: string) => {
            cached_files.set(file, data);
            ipcRenderer
                .invoke("writeFileSync", file, data)
                .catch((error: unknown) => {
                    console.error(error);
                });
        },
        readFileSync: (file: string) => cached_files.get(file) ?? "",
        mkdirSync: (dir: string) => {
            void ipcRenderer.invoke("mkdirSync", dir);
        },
    },
    fsPromise: {
        readFile: (file: string) =>
            ipcRenderer.invoke("readFile", file) as Promise<string>,
    },
};

contextBridge.exposeInMainWorld("remote_replace", remote_replace);

declare global {
    interface Window {
        remote_replace: RemoteReplace;
    }
}

// Load GDevelop scripts and start game
ipcRenderer
    .invoke("giveDocumentInfo")
    .then(((hyperspace_path: string, script_tags: `${string}.js`[]) =>
        script_tags.reduce(
            (promise: Promise<void>, script_tag: `${string}.js`) =>
                promise.then(
                    addPossiblyReplacedScriptLoadSequenceElement.bind(
                        null,
                        script_tag,
                        hyperspace_path,
                    ),
                ),
            Promise.resolve(),
        )) as (...values: unknown[]) => Promise<void>)
    .then(startGame)
    .catch((err: unknown) => {
        ipcRenderer.invoke("Error", err).catch((err: unknown) => {
            console.error(err);
        });
        console.error(err);
    });

async function addPossiblyReplacedScriptLoadSequenceElement(
    script_source: `${string}.js`,
    hyperspace_path: string,
) {
    if (script_source in exclusions) return;
    const replacement_map: ReplacementMap =
        window.remote_replace.app.isPackaged() ?
            replacements
        :   { ...replacements, ...dev_replacements };
    if (!(script_source in replacement_map))
        await addScript(
            remote_replace.path.join(
                hyperspace_path,
                "resources",
                "app.asar",
                "app",
                script_source,
            ),
            false,
        );
    else if (typeof replacement_map[script_source] != "function")
        await addScript(await replacement_map[script_source]);
    else {
        await addScript(
            await replacement_map[script_source](hyperspace_path),
            false,
        );
    }
}

const exclusions = ["code0.js", "data.js"];

type ReplacementMap = Record<
    `${string}.js`,
    | string
    | Promise<string>
    | ((hyperspace_path: string) => Promise<string> | string)
>;
const replacements: ReplacementMap = {
    "pixi-renderers/loadingscreen-pixi-renderer.js":
        "dist/reimplementations/loadingReimplementation.js",
    "Extensions/FileSystem/filesystemtools.js":
        "dist/reimplementations/filesystemReimplementation.js",
    "jsonmanager.js": replaceElectronRemote,
    "pixi-renderers/runtimegame-pixi-renderer.js": replaceElectronRemote,
};
const dev_replacements: ReplacementMap = {};

function replaceElectronRemote(hyperspace_path: string): Promise<string> {
    return ipcRenderer
        .invoke(
            "readHyperspaceFile",
            hyperspace_path,
            "pixi-renderers/runtimegame-pixi-renderer.js",
        )
        .then((renderer_code: string) =>
            renderer_code.replace(
                /(?<=this.getElectronRemote ?= ?\(\) ?=> ?\{)[^]*?(?=\};)/,
                `return window.remote_replace`,
            ),
        )
        .then(
            ipcRenderer.invoke.bind(null, "createTemporaryFile", "renderer.js"),
        );
}

function addScript(script_source: string, module = true) {
    return new Promise<void>((resolve) => {
        const script_orphan = document.createElement("script");
        script_orphan.src = script_source;
        if (module) script_orphan.type = "module";
        script_orphan.crossOrigin = "anonymous";
        script_orphan.className = "wishgranter_script";
        script_orphan.addEventListener("load", () => {
            resolve();
        });
        document.head.appendChild(script_orphan);
    });
}

function startGame() {
    //Initialization
    const gdgame = new gdjs.RuntimeGame(initial_data, {});

    //Create a renderer
    gdgame.getRenderer().createStandardCanvas(document.body);

    //Bind keyboards/mouse/touch events
    gdgame
        .getRenderer()
        .bindStandardEvents(gdgame.getInputManager(), window, document);

    gdgame
        .loadAllAssets(() => {
            gdgame.startGameLoop();
        })
        .catch((err: unknown) => {
            console.error(err);
        });
}

const initial_data: StartupData = {
    eventsFunctionsExtensions: [],
    layouts: null,
    resources: { resources: [] },
};

export interface StartupData {
    eventsFunctionsExtensions: Iterable<{
        globalVariables: { length: number };
        name: string;
    }>;
    layouts: unknown;
    resources: { resources: unknown[] };
}
