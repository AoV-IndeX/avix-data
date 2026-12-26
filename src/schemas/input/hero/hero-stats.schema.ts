import { z } from "zod";
import { statsSchema } from "../../../shared/index.js";

const heroStatsBaseSchema = z.strictObject({
	heroId: z.string().min(1, "Hero ID must not be empty"),
	stats: statsSchema,
});

export const heroStatsSchema = heroStatsBaseSchema;
export type HeroStats = z.infer<typeof heroStatsSchema>;

export const heroStatsGrowthSchema = heroStatsBaseSchema;
export type HeroStatsGrowth = z.infer<typeof heroStatsGrowthSchema>;
