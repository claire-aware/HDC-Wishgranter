import type { JsonProcessingManifestEntry } from "./manifest.ts";
import { getManifestEntry } from "./manifest.ts";

import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"credits"> =
    getManifestEntry("credits", {
        [key]: /\d+/,
        [value]: { txt: /.*/, size: /\d+/ },
    });
export type Credits = Record<number, { txt: string[]; size: number }>;
