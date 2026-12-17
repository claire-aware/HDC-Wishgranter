import { ipcMain, app } from "electron";
import fs from "fs";
import fsPromise from "fs/promises";
import path from "node:path";
import type { RemoteReplace } from "../preload.ts";
import { mainWindow } from "./electronEntrance.ts";

export function handlePreloads(hyperspace_path: string) {
    ipcMain.handle("giveDocumentInfo", () =>
        fsPromise
            .readFile(
                path.join(
                    hyperspace_path,
                    "resources",
                    "app.asar",
                    "app",
                    "index.html",
                ),
                "utf8",
            )
            .then((data) =>
                data
                    .matchAll(/(?<=src=")[\w\-/.]+?\.js(?=")/g)
                    .map((match) => match[0] as `${string}.js`),
            ),
    );
    ipcMain.handle(
        "readHyperspaceFile",
        (_e, hyperspace_path: string, file_name: string) =>
            readHyperspaceFile(hyperspace_path, file_name),
    );
    ipcMain.handle(
        "createTemporaryFile",
        (_e, file_name: string, data: string) =>
            createTemporaryFile(file_name, data),
    );
    new RemoteReplacePreloadHandler();
}

type AwaitedFuncs<T> = {
    [Key in keyof T]: T[Key] extends (...args: never) => unknown ?
        (
            ...args: Parameters<T[Key]>
        ) => Awaited<ReturnType<T[Key]>> | ReturnType<T[Key]>
    :   () => Promise<T[Key]> | T[Key];
};
function readHyperspaceFile(
    hyperspace_path: string,
    file_name: string,
): Promise<string> {
    return fsPromise.readFile(
        path.join(hyperspace_path, "resources", "app.asar", "app", file_name),
        "utf8",
    );
}

async function createTemporaryFile(
    file_name: string,
    data: string,
): Promise<string> {
    const sep_file_name = file_name.split(path.sep);
    await fsPromise.mkdir(path.join(app.getPath("temp"), "Wishgranter"), {
        recursive: true,
    });
    const temp_path = path.join(
        app.getPath("temp"),
        "Wishgranter",
        sep_file_name[sep_file_name.length - 1],
    );
    await fsPromise.writeFile(temp_path, data, { flag: "w" });
    return temp_path;
}
type Flatten<
    T extends Record<string, unknown>,
    Key = keyof T,
    A = Key extends string ?
        T[Key] extends Record<string, unknown> ? Flatten<T[Key]>
        : T[Key] extends () => Record<string, unknown> ?
            Flatten<ReturnType<T[Key]>>
        :   Record<Key, T[Key]>
    :   never,
> =
    (A extends unknown ? (k: A) => void : never) extends (k: infer I) => void ?
        I
    :   never;
class RemoteReplacePreloadHandler implements AwaitedFuncs<
    Flatten<RemoteReplace>
> {
    constructor() {
        for (const key of Object.getOwnPropertyNames(
            this.constructor.prototype,
        ).filter(
            (key) => key != "constructor",
        ) as (keyof RemoteReplacePreloadHandler)[]) {
            ipcMain.handle(
                key,
                (
                    _event,
                    ...args: Parameters<
                        Extract<
                            Flatten<RemoteReplace>[keyof Flatten<RemoteReplace>],
                            //eslint-disable-next-line @typescript-eslint/no-explicit-any
                            (...args: any[]) => any
                        >
                    >
                ) =>
                    (
                        this[key] as (
                            ...args: Parameters<
                                Extract<
                                    Flatten<RemoteReplace>[keyof Flatten<RemoteReplace>],
                                    //eslint-disable-next-line @typescript-eslint/no-explicit-any
                                    (...args: any[]) => any
                                >
                            >
                        ) => ReturnType<
                            Extract<
                                Flatten<RemoteReplace>[keyof Flatten<RemoteReplace>],
                                //eslint-disable-next-line @typescript-eslint/no-explicit-any
                                (...args: any[]) => any
                            >
                        >
                    )(...args),
            );
        }
    }
    getPaths() {
        return;
    }
    join(...file_names: string[]) {
        return path.join(...file_names);
    }
    focus() {
        mainWindow?.focus();
    }
    close() {
        mainWindow?.close();
    }
    setFullScreen(set_fullscreen: boolean) {
        mainWindow?.setFullScreen(set_fullscreen);
    }
    setContentSize(width: number, height: number) {
        mainWindow?.setContentSize(width, height);
    }
    setResizable(set_resizable: boolean) {
        mainWindow?.setResizable(set_resizable);
    }
    setFullScreenable(set_fullscreenable: boolean) {
        mainWindow?.setFullScreenable(set_fullscreenable);
    }
    getPath(path_flag: "documents" | "home" | "temp") {
        const out = app.getPath(path_flag);
        if (path_flag == "temp") {
            if (
                !fs.existsSync(path.join(app.getPath(path_flag), "Wishgranter"))
            )
                fs.mkdirSync(path.join(app.getPath(path_flag), "Wishgranter"));
            return path.join(out, "Wishgranter");
        }
        return out;
    }
    isPackaged() {
        return app.isPackaged;
    }
    sep() {
        return path.sep;
    }
    existsSync(file: string) {
        return !file;
    }
    unlinkSync() {
        return;
    }
    writeFileSync(file: string, data: string) {
        fs.writeFileSync(file, data, { flag: "w", encoding: "utf8" });
    }
    readFileSync(file: string) {
        if (!fs.existsSync(file)) return "undefined";
        if (fs.lstatSync(file).isDirectory()) return "null";
        return fs.readFileSync(file, "utf8");
    }
    readFile(file: string) {
        if (!fs.existsSync(file) || fs.lstatSync(file).isDirectory()) return "";
        return fsPromise.readFile(file, "utf8");
    }
    mkdirSync(file: string) {
        return fs.existsSync(file);
    }
}
