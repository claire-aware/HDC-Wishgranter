import type { JsonManifest } from "./manifest.ts";

export const optional = Symbol("optional");
export const array = Symbol("array");
export const value = Symbol("value");
export const default_value = Symbol("default_value");
export const records = Symbol("record");
export const record = Symbol("record");
export const key = Symbol("key");
export const validator = Symbol("validator");

type JsonProcessingTemplateKey =
    | RegExp
    | ((id: string, state: JsonManifest) => boolean);

export type JsonProcessingTemplate =
    | {
          [key]: JsonProcessingTemplateKey;
          [value]: JsonProcessingTemplateWithoutDefaults;
      }
    | {
          [key]: JsonProcessingTemplateKey;
          [value]: JsonProcessingTemplateWithoutDefaults;
      }[]
    | ({
          [records]: {
              [key]: JsonProcessingTemplateKey;
              [value]: JsonProcessingTemplateWithoutDefaults;
          }[];
      } & { [key: string]: JsonProcessingTemplate })
    | ({
          [record]: {
              [key]: JsonProcessingTemplateKey;
              [value]: JsonProcessingTemplateWithoutDefaults;
          };
      } & { [key: string]: JsonProcessingTemplate })
    | { [key: string]: JsonProcessingTemplate }
    | { [array]: JsonProcessingTemplateWithoutDefaults }
    | { [optional]: JsonProcessingTemplateWithoutDefaults }
    | {
          [validator]: JsonProcessingTemplateKey;
          [default_value]: string | number;
      };

export type JsonProcessingTemplateWithoutDefaults =
    | {
          [key]: JsonProcessingTemplateKey;
          [value]: JsonProcessingTemplateWithoutDefaults;
      }
    | {
          [key]: JsonProcessingTemplateKey;
          [value]: JsonProcessingTemplateWithoutDefaults;
      }[]
    | ((
          | {
                [records]: {
                    [key]: JsonProcessingTemplateKey;
                    [value]: JsonProcessingTemplateWithoutDefaults;
                }[];
            }
          | {
                [record]: {
                    [key]: JsonProcessingTemplateKey;
                    [value]: JsonProcessingTemplateWithoutDefaults;
                };
            }
          | object
      ) & { [key: string]: JsonProcessingTemplateWithoutDefaults })
    | { [array]: JsonProcessingTemplateWithoutDefaults }
    | { [optional]: JsonProcessingTemplateWithoutDefaults }
    | JsonProcessingTemplateKey;

export type JsonObjectFromTemplate<
    Template extends
        | JsonProcessingTemplate
        | JsonProcessingTemplateWithoutDefaults,
> =
    Template extends (
        {
            [validator]: JsonProcessingTemplateKey;
            [default_value]: string | number;
        }
    ) ?
        Template[typeof default_value]
    : Template extends JsonProcessingTemplateKey ? string | number
    : Template extends { [array]: JsonProcessingTemplateWithoutDefaults } ?
        JsonObjectFromTemplate<Template[typeof array]>[]
    : Template extends { [optional]: JsonProcessingTemplateWithoutDefaults } ?
        JsonObjectFromTemplate<Template[typeof optional]> | undefined
    : Template extends (
        {
            [key]: JsonProcessingTemplateKey;
            [value]: JsonProcessingTemplateWithoutDefaults;
        }
    ) ?
        Record<string, Template[typeof value]>
    : Template extends (
        {
            [key]: JsonProcessingTemplateKey;
            [value]: JsonProcessingTemplateWithoutDefaults;
        }[]
    ) ?
        Record<string, Template[number][typeof value]>
    : Template extends (
        {
            [record]: {
                [key]: JsonProcessingTemplateKey;
                [value]: JsonProcessingTemplateWithoutDefaults;
            };
        }
    ) ?
        Record<string, Template[typeof record][typeof value]> & {
            [Key in Exclude<
                typeof record,
                keyof Template
            >]: JsonObjectFromTemplate<Template[Key]>;
        }
    : Template extends (
        {
            [records]: {
                [key]: JsonProcessingTemplateKey;
                [value]: JsonProcessingTemplateWithoutDefaults;
            }[];
        }
    ) ?
        Record<string, Template[typeof records][number][typeof value]> & {
            [Key in Exclude<
                typeof records,
                keyof Template
            >]: JsonObjectFromTemplate<Template[Key]>;
        }
    : Template extends Record<string, JsonProcessingTemplateWithoutDefaults> ?
        {
            [Key in keyof Template]: JsonObjectFromTemplate<Template[Key]>;
        }
    :   never;
