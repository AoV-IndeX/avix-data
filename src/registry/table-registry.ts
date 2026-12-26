import type { ZodType } from "zod";
import type { WorkbookKey } from "../config/workbooks.js";
import { InputSchema } from "../schemas/index.js";

export type TableRegistryEntry = {
	schema: ZodType | null;
	target?: string;
	workbook?: WorkbookKey;
};

export const tableRegistry = {
	// ARCANA
	"1_arcanas": {
		schema: InputSchema.arcanaSchema,
	},

	"2_arcana-stats": {
		schema: InputSchema.arcanaStatsSchema,
		target: "stats",
	},

	// HERO
	"1_heroes": {
		schema: InputSchema.heroSchema,
	},

	"2_hero-stats": {
		schema: InputSchema.heroStatsSchema,
		target: "stats",
	},

	"3_hero-stats-growth": {
		schema: InputSchema.heroStatsGrowthSchema,
		target: "statsGrowth",
	},

	"4_skills": {
		schema: null,
	},

	// EQUIPMENT
	"1_equipments": {
		schema: InputSchema.equipmentSchema,
	},

	"2_equipment-stats": {
		schema: InputSchema.equipmentStatsSchema,
		target: "stats",
	},

	"3_equipment-passives": {
		schema: InputSchema.equipmentPassivesSchema,
		target: "passives",
	},

	// ENCHANTMENT
	"1_enchantments": {
		schema: InputSchema.enchantmentSchema,
	},

	// TALENT
	"1_talents": {
		schema: InputSchema.talentSchema,
	},

	// I18N
	"11_i18n-heroes": {
		schema: InputSchema.translationRowSchema,
		workbook: "I18N",
	},

	"14_i18n-skills": {
		schema: InputSchema.translationRowSchema,
		workbook: "I18N",
	},

	"21_i18n-equipments": {
		schema: InputSchema.translationRowSchema,
		workbook: "I18N",
	},

	"23_i18n-equipment-passives": {
		schema: InputSchema.translationRowSchema,
		workbook: "I18N",
	},

	"31_i18n-arcanas": {
		schema: InputSchema.translationRowSchema,
		workbook: "I18N",
	},

	"41_i18n-enchantments": {
		schema: InputSchema.translationRowSchema,
		workbook: "I18N",
	},

	"51_i18n-talents": {
		schema: InputSchema.translationRowSchema,
		workbook: "I18N",
	},
} satisfies Record<string, TableRegistryEntry>;
