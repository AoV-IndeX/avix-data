import { z } from "zod";
import { statsSchema } from "../../../shared/index.js";

export const arcanaStatsSchema = z.strictObject({
	arcanaId: z.string().min(1, "Arcana ID must not be empty"),
	stats: statsSchema,
});

export type ArcanaStat = z.infer<typeof arcanaStatsSchema>;
