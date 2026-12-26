import { z } from "zod";
import { statsSchema } from "../../shared/index.js";

export const arcanaOutputSchema = z.strictObject({
	arcanaId: z.string().min(1),
	colorId: z.enum(["red", "purple", "teal"]),
	name: z.string().min(1, "Arcana name must not be empty"),
	asset: z.string().min(1, "Arcana asset must not be empty"),
	stats: statsSchema,
});

export const arcanasSchema = z.array(arcanaOutputSchema);

export type ArcanaOutput = z.infer<typeof arcanaOutputSchema>;
export type Arcanas = z.infer<typeof arcanasSchema>;
