import { arcanaTableDefinition } from "../source/normalizer/tables/arcana.js";
import { arcanaStatsTableDefinition } from "../source/normalizer/tables/arcana-stats.js";
import { enchantmentTableDefinition } from "../source/normalizer/tables/enchantment.js";
import { equipmentTableDefinition } from "../source/normalizer/tables/equipment.js";
import { equipmentPassivesTableDefinition } from "../source/normalizer/tables/equipment-passives.js";
import { equipmentStatsTableDefinition } from "../source/normalizer/tables/equipment-stats.js";
import { heroTableDefinition } from "../source/normalizer/tables/hero.js";
import { heroStatsTableDefinition } from "../source/normalizer/tables/hero-stats.js";
import { heroStatsGrowthTableDefinition } from "../source/normalizer/tables/hero-stats-growth.js";
import { talentTableDefinition } from "../source/normalizer/tables/talent.js";
import { translationTableDefinition } from "../source/normalizer/tables/translation.js";
import type { TableDefinition } from "../source/normalizer/types.js";

export const normalizationRegistry: Record<string, TableDefinition> = {
	// ARCANA
	"1_arcanas": arcanaTableDefinition,
	"2_arcana-stats": arcanaStatsTableDefinition,

	// HERO
	"1_heroes": heroTableDefinition,
	"2_hero-stats": heroStatsTableDefinition,
	"3_hero-stats-growth": heroStatsGrowthTableDefinition,

	// EQUIPMENT
	"1_equipments": equipmentTableDefinition,
	"2_equipment-stats": equipmentStatsTableDefinition,
	"3_equipment-passives": equipmentPassivesTableDefinition,

	// ENCHANTMENT
	"1_enchantments": enchantmentTableDefinition,

	// TALENT
	"1_talents": talentTableDefinition,

	// I18N
	"11_i18n-heroes": translationTableDefinition,
	"14_i18n-skills": translationTableDefinition,
	"21_i18n-equipments": translationTableDefinition,
	"23_i18n-equipment-passives": translationTableDefinition,
	"31_i18n-arcanas": translationTableDefinition,
	"41_i18n-enchantments": translationTableDefinition,
	"51_i18n-talents": translationTableDefinition,
};
