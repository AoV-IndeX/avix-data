import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { z } from "zod";

import {
	arcanasSchema,
	enchantmentsSchema,
	equipmentsSchema,
	heroesSchema,
	talentsSchema,
} from "../src/schemas/output/index.js";

import { statsSchema } from "../src/shared/index.js";

const DRAFT = "https://json-schema.org/draft/2020-12/schema";
const STATS_REF = "./stats.schema.json";

const outputDirectory = fileURLToPath(
	new URL("../distribution/schema/output/", import.meta.url),
);

type SchemaDocument = Record<string, unknown>;

const domainSchemas = [
	{
		fileName: "arcanas.schema.json",
		schema: arcanasSchema,
		statsProperties: ["stats"],
	},
	{
		fileName: "enchantments.schema.json",
		schema: enchantmentsSchema,
		statsProperties: [],
	},
	{
		fileName: "equipments.schema.json",
		schema: equipmentsSchema,
		statsProperties: ["stats"],
	},
	{
		fileName: "heroes.schema.json",
		schema: heroesSchema,
		statsProperties: ["stats", "statsGrowth"],
	},
	{
		fileName: "talents.schema.json",
		schema: talentsSchema,
		statsProperties: [],
	},
] as const;

function asRecord(value: unknown, label: string): SchemaDocument {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		throw new Error(`Expected an object at ${label}`);
	}

	return value as SchemaDocument;
}

function toSchemaDocument(schema: z.ZodType, label: string): SchemaDocument {
	const document = z.toJSONSchema(schema, {
		target: "draft-2020-12",
	});

	const result = asRecord(document, label);

	result.$schema = DRAFT;

	return result;
}

function externalizeStats(
	document: SchemaDocument,
	propertiesToReplace: readonly string[],
	label: string,
): void {
	if (propertiesToReplace.length === 0) {
		return;
	}

	const items = asRecord(document.items, `${label}.items`);
	const properties = asRecord(items.properties, `${label}.items.properties`);

	for (const property of propertiesToReplace) {
		const statsProperty = properties[property];

		if (statsProperty === undefined) {
			throw new Error(`Missing stats property "${property}" in ${label}`);
		}

		const statsDocument = asRecord(
			statsProperty,
			`${label}.items.properties.${property}`,
		);

		if (statsDocument.type !== "object") {
			throw new Error(
				`Expected "${property}" to be an object schema in ${label}`,
			);
		}

		properties[property] = {
			$ref: STATS_REF,
		};
	}
}

function serialize(document: SchemaDocument): string {
	return `${JSON.stringify(document, null, 2)}\n`;
}

async function readExisting(path: string): Promise<string | undefined> {
	try {
		return await readFile(path, "utf8");
	} catch (error) {
		if (
			typeof error === "object" &&
			error !== null &&
			"code" in error &&
			error.code === "ENOENT"
		) {
			return undefined;
		}

		throw error;
	}
}

async function main(): Promise<void> {
	const args = process.argv.slice(2);
	const checkOnly = args.includes("--check");

	if (args.some((arg) => arg !== "--check")) {
		throw new Error("Usage: generate-schemas.ts [--check]");
	}

	const generated = new Map<string, string>();

	// Generate the independent shared stats schema.
	const statsDocument = toSchemaDocument(statsSchema, "stats");

	generated.set("stats.schema.json", serialize(statsDocument));

	// Generate domain schemas and externalize stats references.
	for (const entry of domainSchemas) {
		const document = toSchemaDocument(entry.schema, entry.fileName);

		externalizeStats(document, entry.statsProperties, entry.fileName);

		generated.set(entry.fileName, serialize(document));
	}

	if (checkOnly) {
		const outdated: string[] = [];

		for (const [fileName, expected] of generated) {
			const path = join(outputDirectory, fileName);
			const actual = await readExisting(path);

			if (actual !== expected) {
				outdated.push(fileName);
			}
		}

		if (outdated.length > 0) {
			console.error("Generated schemas are outdated:");

			for (const fileName of outdated) {
				console.error(`  - ${fileName}`);
			}

			console.error("\nRun pnpm schema:generate to update them.");
			process.exitCode = 1;
			return;
		}

		console.log("JSON Schemas are up to date.");
		return;
	}

	await mkdir(outputDirectory, { recursive: true });

	for (const [fileName, content] of generated) {
		await writeFile(join(outputDirectory, fileName), content, "utf8");

		console.log(`Generated ${fileName}`);
	}

	console.log(`\nGenerated ${generated.size} JSON Schemas.`);
}

await main();
