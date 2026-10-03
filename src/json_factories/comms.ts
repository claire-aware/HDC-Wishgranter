/* eslint-disable @typescript-eslint/no-unused-vars */
import type { JsonProcessingManifestEntry } from "../fileFactory.ts";
import { getManifestEntry } from "../fileFactory.ts";
import { key, value } from "./template.ts";

export const manifest: JsonProcessingManifestEntry<"comms"> = getManifestEntry(
    "comms",
    [
        {
            [key]: /.*/,
            [value]: { [key]: /text_\d+/, [value]: /.*/ },
        },
        {
            [key]: /.*/,
            [value]: /.*/,
        },
    ],
);

export type Barks = Record<string, Record<`text_${number}`, string[]> | string>;

export function isCommsPrefix(_id: string): boolean {
    return true;
}
export function isHostileAbilityComms(_id: string): boolean {
    return true;
}
export function isAllyAbilityComms(_id: string): boolean {
    return true;
}
export function isPlayerAbilityComms(_id: string): boolean {
    return true;
}
