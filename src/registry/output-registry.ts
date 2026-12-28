import type { ZodType } from "zod";

import {
	arcanasSchema,
	enchantmentsSchema,
	equipmentsSchema,
	heroesSchema,
	talentsSchema,
} from "../schemas/output/index.js";

export type OutputRegistryEntry = {
	fileName: string;
	schema: ZodType;
};

export const outputRegistry = {
	"1_arcanas": {
		fileName: "arcanas.json",
		schema: arcanasSchema,
	},
	"1_enchantments": {
		fileName: "enchantments.json",
		schema: enchantmentsSchema,
	},
	"1_equipments": {
		fileName: "equipments.json",
		schema: equipmentsSchema,
	},
	"1_heroes": {
		fileName: "heroes.json",
		schema: heroesSchema,
	},
	"1_talents": {
		fileName: "talents.json",
		schema: talentsSchema,
	},
} satisfies Record<string, OutputRegistryEntry>;
