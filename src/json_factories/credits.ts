import type { JsonProcessingManifestEntry } from "../fileFactory.ts";
import { getManifestEntry } from "../fileFactory.ts";
import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"credits"> =
    getManifestEntry("credits", {
        [key]: /\d+/,
        [value]: { txt: /.*/, size: /\d+/ },
    });
export type Credits = Record<number, { txt: string[]; size: number }>;
