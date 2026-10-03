import {
    getManifestEntry,
    type JsonProcessingManifestEntry,
} from "../fileFactory.ts";
import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"tutorials"> =
    getManifestEntry("tutorials", {
        [key]: /tut_.+/,
        [value]: { txt: /.*/ },
    });

export type Tutorials = Record<`tut_${string}`, { txt: string }>;
