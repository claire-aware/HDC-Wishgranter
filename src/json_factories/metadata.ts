import type { JsonProcessingManifestEntry } from "../fileFactory.ts";
import { getManifestEntry } from "../fileFactory.ts";
import { default_value, optional, validator } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"metadata"> =
    getManifestEntry("metadata", {
        name: { [validator]: /.*/, [default_value]: "Unkown Mod" },
        description: { [optional]: /.*/ },
        icon_path: { [optional]: /.*/ },
        version: { [optional]: /\d+\.\d+\.\d+/ },
    });
export interface ModMetadata {
    name: string;
    description?: string;
    icon_path?: string;
    version?: string;
}
