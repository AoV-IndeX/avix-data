import { z } from "zod";

export const statCatalog = {
	attackDamage: z.number().optional(),
	abilityPower: z.number().optional(),
	attackSpeed: z.number().optional(),
	criticalRate: z.number().optional(),
	criticalDamage: z.number().optional(),
	physicalPierce: z.number().optional(),
	physicalPiercePct: z.number().optional(),
	magicPierce: z.number().optional(),
	magicPiercePct: z.number().optional(),
	physicalLifesteal: z.number().optional(),
	magicLifesteal: z.number().optional(),
	physicalArmor: z.number().optional(),
	magicArmor: z.number().optional(),
	maxHp: z.number().optional(),
	hpRegen: z.number().optional(),
	maxMana: z.number().optional(),
	manaRegen: z.number().optional(),
	movementSpeed: z.number().optional(),
	cooldownReduction: z.number().optional(),
	resistance: z.number().optional(),
	damageDealt: z.number().optional(),
	damageReduction: z.number().optional(),
	healingEfficiency: z.number().optional(),
};

export type StatKey = keyof typeof statCatalog;

export const statsSchema = z.strictObject(statCatalog);

export type Stats = z.infer<typeof statsSchema>;

export const STAT_KEYS = Object.keys(statCatalog) as StatKey[];
