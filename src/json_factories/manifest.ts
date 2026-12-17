import type { RuntimeScene } from "../gdjs.js";
import type { Code0Adjuster } from "../mods/mod.ts";
import {
    array,
    default_value,
    key,
    optional,
    record,
    records,
    validator,
    value,
    type JsonObjectFromTemplate,
    type JsonProcessingTemplate,
    type JsonProcessingTemplateWithoutDefaults,
} from "./template.ts";
import {
    manifest as card_animations_manifest,
    type CardAnimations,
} from "./card_animations.ts";
import { manifest as cards_manifest, type Cards } from "./cards.ts";
import {
    manifest as cloud_labels_manifest,
    type CloudLabels,
} from "./cloud_labels.ts";
import { manifest as comms_manifest, type Barks } from "./comms.ts";
import { manifest as credits_manifest, type Credits } from "./credits.ts";
import { manifest as data_manifest, type Data } from "./data.ts";
import {
    manifest as encounters_manifest,
    type Encounters,
} from "./encounters.ts";
import { manifest as factions_manifest, type Factions } from "./factions.ts";
import {
    manifest as loot_list_card_manifest,
    type LootListCard,
} from "./loot_list_card.ts";
import {
    manifest as loot_list_up_manifest,
    type LootListUp,
} from "./loot_list_up.ts";
import { manifest as metadata_manifest, type ModMetadata } from "./metadata.ts";
import { manifest as sp_up_manifest, type BaselineUpgrades } from "./sp_up.ts";

import {
    manifest as text_lists_manifest,
    type TextLists,
} from "./text_lists.ts";
import { manifest as tooltips_manifest, type Tooltips } from "./tooltips.ts";
import { manifest as tutorials_manifest, type Tutorials } from "./tutorials.ts";
import {
    manifest as unlock_cond_manifest,
    type UnlockCond,
} from "./unlock_cond.ts";
import { manifest as upgrades_manifest, type Upgrades } from "./upgrades.ts";

export interface JsonManifest {
    comms: Barks;
    cards: Cards;
    encounters: Encounters;
    loot_list_up: LootListUp;
    text_lists: TextLists;
    tutorials: Tutorials;
    upgrades: Upgrades;
    cloud_labels: CloudLabels;
    credits: Credits;
    loot_list_card: LootListCard;
    sp_up: BaselineUpgrades;
    tooltips: Tooltips;
    unlock_cond: UnlockCond;
    data: Data;
    card_animations: CardAnimations;
    metadata: ModMetadata;
    factions: Factions;
}
export const json_manifest: {
    [EntrantName in keyof JsonManifest]: JsonProcessingManifestEntry<EntrantName>;
} = {
    comms: comms_manifest,
    cards: cards_manifest,
    encounters: encounters_manifest,
    loot_list_up: loot_list_up_manifest,
    text_lists: text_lists_manifest,
    tutorials: tutorials_manifest,
    upgrades: upgrades_manifest,
    cloud_labels: cloud_labels_manifest,
    credits: credits_manifest,
    loot_list_card: loot_list_card_manifest,
    sp_up: sp_up_manifest,
    tooltips: tooltips_manifest,
    unlock_cond: unlock_cond_manifest,
    data: data_manifest,
    metadata: metadata_manifest,
    card_animations: card_animations_manifest,
    factions: factions_manifest,
};

export function isKeyOf(
    json_name: keyof JsonManifest,
    subpath_or_format?:
        | string
        | JsonProcessingTemplate
        | JsonProcessingTemplateWithoutDefaults,
): (id: string, state: JsonManifest) => boolean;
export function isKeyOf(
    json_name: keyof JsonManifest,
    subpath: string,
    format: JsonProcessingTemplate | JsonProcessingTemplateWithoutDefaults,
): (id: string, state: JsonManifest) => boolean;
export function isKeyOf(
    json_name: keyof JsonManifest,
    subpath_or_of_type?:
        | string
        | JsonProcessingTemplate
        | JsonProcessingTemplateWithoutDefaults,
    of_type?: JsonProcessingTemplate | JsonProcessingTemplateWithoutDefaults,
): (id: string, state: JsonManifest) => boolean {
    return (id, state: JsonManifest) => {
        const json = state[json_name];
        if (!subpath_or_of_type) return Object.hasOwn(json, id);
        if (!(typeof subpath_or_of_type == "string"))
            return (
                Object.hasOwn(json, id) &&
                validateObjectFromTemplate(
                    json[id as keyof typeof json],
                    subpath_or_of_type,
                    state,
                )
            );
        const object_with_key = subpath_or_of_type
            .split("/")
            .reduce((result, key) => result[key as keyof typeof result], json);
        return (
            Object.hasOwn(object_with_key, id) &&
            (!of_type ||
                validateObjectFromTemplate(
                    object_with_key[id as keyof typeof object_with_key],
                    of_type,
                    state,
                ))
        );
    };
}

export interface JsonProcessingManifestEntry<
    EntrantName extends keyof JsonManifest,
> {
    prerequisites?: (keyof JsonManifest)[];
    reasonable_default: JsonManifest[EntrantName];
    sources: {
        [SubKey in keyof JsonManifest]?: {
            validator: (test_string: string) => boolean;
            extractor: (test_string: string) => JsonManifest[EntrantName];
        };
    } & {
        "code0.js"?: {
            extractor: (
                event_list: (runtime_scene: RuntimeScene) => void,
            ) => JsonManifest[EntrantName];
        };
    };
    merger: (
        a: JsonManifest[EntrantName],
        b: Partial<JsonManifest[EntrantName]>,
    ) => JsonManifest[EntrantName];
    application?: {
        [Applicator in keyof JsonManifest]?: JsonProcessingApplication<
            JsonManifest[EntrantName],
            Applicator
        >;
    } & {
        code0?: JsonProcessingCodeApplication<JsonManifest[EntrantName]>;
    };
}
export type JsonProcessingApplication<
    Target extends JsonManifest[keyof JsonManifest],
    Applicator extends keyof JsonManifest,
    AdditionalSources extends (keyof JsonManifest)[] = ["cards"],
> =
    | ((source: Target) => JsonManifest[Applicator])
    | {
          additional_sources: AdditionalSources;
          applicator: (
              source: Target,
              ...additional_sources: JsonManifest[AdditionalSources[number]][]
          ) => JsonManifest[Applicator];
      };

export type JsonProcessingCodeApplication<
    Target extends JsonManifest[keyof JsonManifest],
    AdditionalSources extends (keyof JsonManifest)[] = (keyof JsonManifest)[],
> =
    | ((source: Target) => Code0Adjuster)
    | {
          additional_sources: `${keyof JsonManifest}.json`[];
          applicator: (
              source: Target,
              ...additional_sources: AdditionalSources[]
          ) => Code0Adjuster;
      };

export function getReasonableDefault<ManifestEntry extends keyof JsonManifest>(
    manifest_entry: ManifestEntry,
): JsonManifest[ManifestEntry] {
    return json_manifest[manifest_entry].reasonable_default;
}

function getReasonableDefaultFromTemplate<
    ListTemplate extends JsonProcessingTemplate,
>(list_template: ListTemplate): JsonObjectFromTemplate<ListTemplate> {
    // Unpack collections
    if (Array.isArray(list_template) || key in list_template)
        return {} as unknown as JsonObjectFromTemplate<ListTemplate>;
    if (Object.hasOwn(list_template, optional)) {
        return undefined as JsonObjectFromTemplate<ListTemplate>;
    }
    if (Object.hasOwn(list_template, array)) {
        return [] as unknown as JsonObjectFromTemplate<ListTemplate>;
    }

    if (Object.hasOwn(list_template, default_value)) {
        return (list_template as { [default_value]: string })[
            default_value
        ] as JsonObjectFromTemplate<ListTemplate>;
    }

    return Object.fromEntries(
        Object.getOwnPropertyNames(list_template)
            .filter(
                (property_name) =>
                    !(
                        optional in
                        list_template[property_name as keyof unknown]
                    ),
            )
            .map((property_name) => [
                property_name,
                getReasonableDefaultFromTemplate(
                    list_template[property_name as keyof unknown],
                ),
            ]),
    ) as unknown as JsonObjectFromTemplate<ListTemplate>;
}

export function getManifestEntry<
    Key extends keyof JsonManifest,
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
    ListTemplate extends JsonProcessingTemplate,
>(
    json_name: Key,
    list_template: ListTemplate,
): JsonProcessingManifestEntry<Key> {
    return {
        reasonable_default: getReasonableDefaultFromTemplate(
            list_template,
        ) as JsonManifest[Key],
        sources: {
            [json_name]: {
                validator: getManifestValidator(list_template),
                extractor: getManifestExtractor(list_template),
            },
        },
        merger: mergeDeep,
    };
}

function getManifestValidator(
    list_template: JsonProcessingTemplate,
): (test_string: string, state: JsonManifest) => boolean {
    return (json_text, state) => {
        try {
            const parsed_json = JSON.parse(json_text) as unknown;
            return validateObjectFromTemplate(
                parsed_json,
                list_template,
                state,
            );
        } catch (err: unknown) {
            console.warn("Invalid Json:", err);
            return false;
        }
    };
}

function validateObjectFromTemplate(
    object_to_validate: unknown,
    list_template:
        | JsonProcessingTemplate
        | JsonProcessingTemplateWithoutDefaults,
    state: JsonManifest,
): boolean {
    {
        // Remove syntactic sugar
        if (Array.isArray(list_template)) {
            return validateObjectFromTemplate(
                object_to_validate,
                {
                    [records]: list_template,
                },
                state,
            );
        }
        if (record in list_template) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { [record]: _omitted, ...exceptions } = list_template;
            return validateObjectFromTemplate(
                object_to_validate,
                {
                    [records]: [list_template[record]],
                    ...exceptions,
                },
                state,
            );
        }
        if (key in list_template) {
            return validateObjectFromTemplate(
                object_to_validate,
                {
                    [records]: [list_template],
                },
                state,
            );
        }
    }

    {
        // Unpack collections
        if (optional in list_template) {
            return (
                object_to_validate == undefined ||
                validateObjectFromTemplate(
                    object_to_validate,
                    list_template[optional],
                    state,
                )
            );
        }
        if (array in list_template) {
            if (!Array.isArray(object_to_validate)) return false;
            return object_to_validate.every((element: unknown) =>
                validateObjectFromTemplate(
                    element,
                    list_template[array],
                    state,
                ),
            );
        }
        if (records in list_template) {
            return (
                Object.getOwnPropertyNames(object_to_validate).every(
                    (property_name) => {
                        if (property_name in list_template)
                            return validateObjectFromTemplate(
                                (object_to_validate as Record<string, unknown>)[
                                    property_name as keyof unknown
                                ],

                                list_template[property_name as keyof unknown],
                                state,
                            );
                        else
                            return list_template[records].some(
                                (record) =>
                                    (typeof record[key] == "function" ?
                                        record[key](property_name, state)
                                    :   record[key].test(property_name)) &&
                                    validateObjectFromTemplate(
                                        (
                                            object_to_validate as Record<
                                                string,
                                                unknown
                                            >
                                        )[property_name],
                                        record[value],
                                        state,
                                    ),
                            );
                    },
                ) &&
                Object.getOwnPropertyNames(list_template)

                    .filter(
                        (property_name) =>
                            !(
                                optional in
                                list_template[property_name as keyof unknown]
                            ),
                    )
                    .every(
                        (property_name) =>
                            (object_to_validate as Record<string, unknown>)[
                                property_name
                            ] != undefined,
                    )
            );
        }
    }

    if (validator in list_template) {
        if (typeof list_template[validator] == "function")
            return list_template[validator](
                object_to_validate as string,
                state,
            );
        return list_template[validator].test(object_to_validate as string);
    }

    return Object.getOwnPropertyNames(list_template).every(
        (property_name) =>
            (property_name in (object_to_validate as Record<string, unknown>) ||
                Object.hasOwn(
                    list_template[property_name as keyof unknown],
                    "optional",
                )) &&
            validateObjectFromTemplate(
                (object_to_validate as Record<string, unknown>)[property_name],
                list_template[property_name as keyof unknown],
                state,
            ),
    );
}

function getManifestExtractor<ListTemplate extends JsonProcessingTemplate>(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _list_template: ListTemplate,
): (json: string) => JsonObjectFromTemplate<ListTemplate> {
    return (test_string) => {
        return JSON.parse(test_string) as JsonObjectFromTemplate<ListTemplate>;
    };
}

function mergeDeep<MergeTarget = object>(
    target: MergeTarget,
    addition?: Partial<MergeTarget>,
): MergeTarget {
    if (addition == undefined) return target;
    if (Array.isArray(target))
        return target
            .map((target_element: { name?: string }) => {
                if (target_element.name == undefined) return target_element;
                return mergeDeep(
                    target_element,
                    (
                        addition as Partial<MergeTarget> & { name?: string }[]
                    ).find((additional_element) => {
                        if (additional_element.name == undefined) return false;
                        return additional_element.name == target_element.name;
                    }),
                );
            })
            .concat(
                (addition as Partial<MergeTarget> & { name?: string }[]).filter(
                    (additional_element) => {
                        if (additional_element.name == undefined) return true;
                        return (
                            target.find((target_element: { name?: string }) => {
                                if (target_element.name == undefined)
                                    return false;
                                return (
                                    target_element.name ==
                                    additional_element.name
                                );
                            }) == undefined
                        );
                    },
                ),
            ) as MergeTarget;
    if (["number", "string", "boolean"].includes(typeof target))
        return addition as MergeTarget;
    const out: Partial<MergeTarget> = {};
    for (const property in target) {
        if (!(property in (addition as object)))
            out[property] = target[property];
        else out[property] = mergeDeep(target[property], addition[property]);
    }

    for (const property in addition) {
        if (property in (target as object)) continue;
        out[property] = addition[property];
    }

    return out as MergeTarget;
}
