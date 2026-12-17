import type { RuntimeScene } from "../gdjs.js";
import type { JsonManifest } from "../json_factories/manifest.ts";
import { json_manifest } from "../json_factories/manifest.ts";

export class Mod {
    enabled = true;
    has_loaded = false;
    private _valid = true;
    protected set valid(new_valid: boolean) {
        this._valid = new_valid;
    }
    public get valid() {
        return this._valid;
    }
    private _mod_directory_path = "";
    protected get mod_directory_path() {
        return this._mod_directory_path;
    }
    protected set mod_directory_path(new_path: string) {
        this._mod_directory_path = new_path;
    }
    protected file_getter: (file_path: string) => Promise<string>;
    protected file_map = new Map<string, string>();
    constructor(
        enabled: boolean,
        mod_directory_path: string,
        file_getter?: (file_path: string) => Promise<string>,
    ) {
        this.enabled = enabled;
        this.mod_directory_path = mod_directory_path;
        this.file_getter =
            file_getter ??
            ((file_name) =>
                window.remote_replace.fsPromise.readFile(
                    window.remote_replace.path.join(
                        this.mod_directory_path,
                        file_name,
                    ),
                ));
    }
    extractJson<
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
        OutputKey extends keyof JsonManifest,
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
        SourceKey extends keyof JsonManifest,
    >(output_json_name: OutputKey, source_name: SourceKey) {
        this.cachedJsons[output_json_name] = json_manifest[
            output_json_name
        ].merger(
            this.cachedJsons[output_json_name] ??
                json_manifest[output_json_name].reasonable_default,
            json_manifest[output_json_name].sources[source_name]?.extractor(
                this.file_map.get(source_name) ?? "",
            ) ?? {},
        );
    }
    cachedJsons: Partial<JsonManifest> = {};
    getCachedJson<JsonName extends keyof JsonManifest>(
        json_name: JsonName,
    ): JsonManifest[JsonName] {
        if (!this.cachedJsons[json_name])
            throw new ReferenceError(
                "Cached jsons were accessed before jsons were cached",
            );
        return this.cachedJsons[json_name] as JsonManifest[JsonName];
    }
    getCode(): string | undefined {
        return undefined;
    }
    protected cached_code_0_adjustment: Code0Adjuster | undefined = undefined;
    async getCode0Adjustments(): Promise<Code0Adjuster> {
        if (this.cached_code_0_adjustment) return this.cached_code_0_adjustment;
        const file = this.file_map.get("code0adjustments.js");
        if (!file) return (out) => out;
        try {
            const adjustment = (
                (await import(
                    window.remote_replace.path.join(
                        this.mod_directory_path,
                        "code0adjustments.js",
                    )
                )) as {
                    code0Adjuster?: Code0Adjuster;
                }
            ).code0Adjuster;
            if (adjustment) return (this.cached_code_0_adjustment = adjustment);
            return (out) => out;
        } catch {
            return (out) => out;
        }
    }
    hasModPath(mod_path: string) {
        return mod_path == this.mod_directory_path;
    }
}

export type Code0Adjuster = (
    adjustable: (runtime_scene: RuntimeScene) => void,
    state: JsonManifest,
) => (runtime_scene: RuntimeScene) => void;
