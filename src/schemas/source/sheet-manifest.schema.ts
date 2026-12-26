import { z } from "zod";

const manifestBaseSchema = {
	table: z.string().min(1),
	gid: z.string().min(1),
	isEnabled: z.boolean(),
	headers: z.array(z.string().min(1)).min(1),
};

const mainManifestEntrySchema = z.strictObject({
	...manifestBaseSchema,
	type: z.literal("main"),
	primaryKey: z.array(z.string().min(1)).min(1),
});

const extensionManifestEntrySchema = z.strictObject({
	...manifestBaseSchema,
	type: z.literal("extension"),
	primaryKey: z.array(z.string().min(1)).min(1),
	parent: z.string().min(1),
	relations: z.tuple([z.string().min(1)]),
	cardinality: z.enum(["one", "many"]),
});

const i18nManifestEntrySchema = z.strictObject({
	...manifestBaseSchema,
	type: z.literal("i18n"),
	primaryKey: z.tuple([z.literal("key")]),
	parent: z.string().min(1),
	relations: z.array(z.string().min(1)).min(1),
});

export const manifestEntrySchema = z.discriminatedUnion("type", [
	mainManifestEntrySchema,
	extensionManifestEntrySchema,
	i18nManifestEntrySchema,
]);

export const sheetManifestSchema = z.array(manifestEntrySchema);

export type ManifestEntry = z.infer<typeof manifestEntrySchema>;
export type SheetManifest = z.infer<typeof sheetManifestSchema>;
