import type { JsonProcessingManifestEntry } from "../fileFactory.ts";
import { getManifestEntry } from "../fileFactory.ts";
import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"tooltips"> =
    getManifestEntry("tooltips", {
        [key]: /.*/,
        [value]: { header: /.*/, txt: /.*/, suf: /.*/ },
    });
export type Tooltips = Record<
    string,
    { header?: string; txt: string; suf?: number }
>;
