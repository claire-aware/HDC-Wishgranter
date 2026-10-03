import type { JsonProcessingManifestEntry } from "../fileFactory.ts";
import { getManifestEntry } from "../fileFactory.ts";
import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"unlock_cond"> =
    getManifestEntry("unlock_cond", {
        [key]: /.*/,
        [value]: { cond: /.*/, unlock: /.*/ },
    });

export type UnlockCond = Record<string, { cond: string; unlock: string }>;
