import { z } from "zod";

const roleIdSchema = z.enum([
	"warrior",
	"mage",
	"assassin",
	"tank",
	"marksman",
	"support",
]);

const laneIdSchema = z.enum(["slayer", "jungle", "mid", "dragon", "roam"]);

export const heroSchema = z.strictObject({
	heroId: z.string().min(1, "Hero ID must not be empty"),
	roleIds: z.array(roleIdSchema).max(2),
	laneIds: z.array(laneIdSchema).max(3),
	nameKey: z.string().min(1, "Hero name key must not be empty"),
	assetAvatar: z.string().min(1, "Hero asset avatar must not be empty"),
	assetSplash: z.string().min(1, "Hero asset splash must not be empty"),
	// skills
});

export type Hero = z.infer<typeof heroSchema>;
