import { type Code0Adjuster, Mod } from "./mod.ts";

export class BaseGameMod extends Mod {
    protected get mod_directory_path(): string {
        return window.remote_replace.path.join(
            document
                .getElementById("hyperspace-file-location-input")
                ?.getAttribute("value") ?? "",
            "resources",
            "app.asar",
            "app",
        );
    }
    protected set mod_directory_path(_who_cares: string) {
        return;
    }
    constructor(
        enabled: boolean,
        mod_directory_path = "",
        file_getter?: (file_path: string) => Promise<string>,
    ) {
        super(enabled, mod_directory_path, file_getter);
    }
    getCode(): string | undefined {
        return this.file_map.get("code0.js");
    }
    getCode0Adjustments(): Promise<Code0Adjuster> {
        return new Promise((resolve) => {
            resolve((out) => out);
        });
    }
}
