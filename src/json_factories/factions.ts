import type { JsonProcessingManifestEntry } from "../fileFactory.ts";
import { getManifestEntry } from "../fileFactory.ts";
import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"factions"> =
    getManifestEntry("factions", { [key]: /.*/, [value]: {} });

export type Factions = Record<string, { color: string }>;
