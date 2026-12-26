import { z } from "zod";

export const arcanaSchema = z.strictObject({
	arcanaId: z.string().min(1, "Arcana ID must not be empty"),
	colorId: z.enum(["red", "purple", "teal"]),
	nameKey: z.string().min(1, "Arcana name key must not be empty"),
	asset: z.string().min(1, "Arcana asset must not be empty"),
});

export type Arcana = z.infer<typeof arcanaSchema>;
