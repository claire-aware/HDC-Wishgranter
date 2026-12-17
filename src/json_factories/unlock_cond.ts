import type { JsonProcessingManifestEntry } from "./manifest.ts";
import { getManifestEntry } from "./manifest.ts";

import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"unlock_cond"> =
    getManifestEntry("unlock_cond", {
        [key]: /.*/,
        [value]: { cond: /.*/, unlock: /.*/ },
    });

export type UnlockCond = Record<string, { cond: string; unlock: string }>;
