import { z } from "zod";
import { statsSchema } from "../../../shared/index.js";

export const equipmentStatsSchema = z.strictObject({
	equipmentId: z.string().min(1, "Equipment ID must not be empty"),
	stats: statsSchema,
});

export type EquipmentStats = z.infer<typeof equipmentStatsSchema>;
