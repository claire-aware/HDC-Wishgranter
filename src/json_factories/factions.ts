import type { JsonProcessingManifestEntry } from "./manifest.ts";
import { getManifestEntry } from "./manifest.ts";

import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"factions"> =
    getManifestEntry("factions", { [key]: /.*/, [value]: {} });

export type Factions = Record<string, { color: string }>;
