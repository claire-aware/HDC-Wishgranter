import type { JsonProcessingManifestEntry } from "./manifest.ts";
import { getManifestEntry } from "./manifest.ts";

import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"cloud_labels"> =
    getManifestEntry("cloud_labels", {
        [key]: /.*/,
        [value]: { txt: /.*/, size: /\d+/ },
    });

export type CloudLabels = Record<string, { txt: string; size: number }>;
