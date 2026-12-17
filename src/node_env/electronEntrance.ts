/**
 * This is the file handling the startup and lifetime of the game
 * running in Electron Runtime.
 */
// Modules to control application life and create native browser window
import { app, BrowserWindow, shell, Menu, dialog } from "electron";
import path from "path";
import fs from "fs";
import os from "os";
import { findSteamApp } from "steam-locate";
import { updateElectronApp } from "update-electron-app";
import { handlePreloads } from "./preloadHandler.ts";

const help_text = `Hyperspace Wishgranter: A mod loader for Hyperspace Deck Command
    -h | --help : Display this text
    -n | --noUpdate : Do not run auto updater
    -d | --devTools : Also open developer console
    -c PATH | --config PATH : Set non-standard config location
    -H PATH | --hyperspacePath PATH : Set non-standard Hyperspace Deck Command location
    -m PATH | --modsPath PATH : Set non-standard mods location
`;

export interface Config {
    hyperspace_path?: string;
    mods_path?: string;
    mod_paths?: (string | { mod_directory_path: string; enabled: boolean })[];
}

initialize();

// Keep a global reference of the window object, if you don't, the window will
// be closed automatically when the JavaScript object is garbage collected.
export let mainWindow: BrowserWindow | null = null;

function initialize() {
    if (hasFlag("h", "help")) {
        console.log(help_text);
        return;
    }

    if (!hasFlag("n", "noUpdate") && app.isPackaged) updateElectronApp();

    // This method will be called when Electron has finished
    // initialization and is ready to create browser windows.
    // Some APIs can only be used after this event occurs.
    app.on("ready", createWindow);
}

function createWindow() {
    const default_hdc_path = path.join(os.homedir(), "HDC");
    const config_path =
        getFlag("c", "config") ?? path.join(default_hdc_path, "config.json");
    let config: Config | undefined;
    try {
        config = JSON.parse(fs.readFileSync(config_path, "utf8")) as Config;
    } catch (error) {
        console.error("Config read error:", error);
        config = undefined;
    }
    // Make sure Hyperspace Deck Command exists before window opens
    getHyperspacePath(config)
        .then((hyperspace_path) => {
            handlePreloads(hyperspace_path);

            // Create the browser window.
            mainWindow = new BrowserWindow({
                width: 1280,
                height: 720,
                useContentSize: true,
                title: "Hyperspace Deck Command: Wishgranter",
                backgroundColor: "#000000",
                webPreferences: {
                    preload: path.join(import.meta.dirname, "..", "preload.js"),
                },
            });

            // Open external link in the OS default browser
            mainWindow.webContents.setWindowOpenHandler((details) => {
                void shell.openExternal(details.url);
                return {
                    action: "deny",
                };
            });

            Menu.setApplicationMenu(null);

            // Open the DevTools.
            if (hasFlag("d", "devTools") || !app.isPackaged) {
                mainWindow.webContents.openDevTools();
            }

            // Emitted when the window is closed.
            mainWindow.on("closed", function () {
                // De-reference the window object, usually you would store windows
                // in an array if your app supports multi windows, this is the time
                // when you should delete the corresponding element.
                mainWindow = null;
                fs.rmSync(path.join(app.getPath("temp"), "Wishgranter"), {
                    force: true,
                    recursive: true,
                });
                app.quit();
            });
        })
        .catch((err: unknown) => {
            console.error(err);
            app.quit();
        });
}

async function getHyperspacePath(config: Config | undefined): Promise<string> {
    const hyperspace_path =
        getFlag("H", "hyperspacePath") ??
        config?.hyperspace_path ??
        (await findSteamApp("2711190")).installDir ??
        dialog.showOpenDialogSync({
            properties: ["openFile"],
            title: "Select Hyperspace Deck Command",
        })?.[0];

    if (!hyperspace_path) {
        throw new Error("Program Canceled");
    }
    const is_directory = fs.existsSync(
        path.join(hyperspace_path, "resources", "app.asar"),
    );
    const is_application = fs.existsSync(
        path.join(hyperspace_path, "..", "resources", "app.asar"),
    );
    if (!(is_directory || is_application)) {
        dialog.showErrorBox(
            "Invalid Game Location",
            `Hyperspace Deck Command not found at ${hyperspace_path}. Please ${
                hasFlag("H", "hyperspacePath") ? "pick a valid location"
                : config?.hyperspace_path ?
                    "remove the invalid hyperspace location from your config file"
                :   "download Hyperspace Deck Command on steam or select a valid installation"
            }.`,
        );
        throw new Error("Invalid Hyperspace Deck Command location");
    }
    if (is_application) return path.join(hyperspace_path, "..");

    return hyperspace_path;
}

function hasFlag(small_flag: string, large_flag: string): boolean {
    return (
        `--${large_flag}` in process.argv ||
        process.argv
            .filter((arg) => /^-[^-]/.test(arg))
            .some((arg) => arg.includes(small_flag))
    );
}

function getFlag(small_flag: string, large_flag: string): string | undefined {
    const flag_index = process.argv.findIndex(
        (arg) => arg == `--${large_flag}` || arg.endsWith(small_flag),
    );
    if (flag_index == -1 || !process.argv[flag_index + 1].startsWith("-"))
        return undefined;
    return process.argv[flag_index + 1];
}
