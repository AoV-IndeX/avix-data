import {
	assembleDataset,
	emitJsonArtifacts,
	loadCompilerStore,
	localizeDataset,
	type ValidatedOutputDataset,
	validateDataset,
	validateLocalizedDataset,
} from "../src/compiler/index.js";
import { LOCALES } from "../src/config/locales.js";

const store = await loadCompilerStore();

const dataset = assembleDataset(store);
const validation = validateDataset(dataset);

console.log("\n=== SOURCE INGESTION ===");
console.log("Source tables:", store.tables.size);

console.log("\n=== DATASET ASSEMBLY ===");
console.log("Dataset tables:", dataset.tables.size);
console.log("Dataset integrity:", validation.valid);
console.log("Integrity issues:", validation.issueCount);

if (!validation.valid) {
	console.error(validation.issues);
	throw new Error("Dataset integrity validation failed.");
}

const expectedTableCounts = new Map<string, number>();

for (const [table, value] of dataset.tables) {
	if (value.manifest.type === "main") {
		expectedTableCounts.set(table, value.rows.length);
	}
}

const validatedOutputs: ValidatedOutputDataset[] = [];

for (const locale of LOCALES) {
	console.log(`\n=== OUTPUT VALIDATION: ${locale.toUpperCase()} ===`);

	const localized = localizeDataset(dataset, locale);
	const validated = validateLocalizedDataset(localized);

	validatedOutputs.push(validated);

	for (const artifact of validated.artifacts) {
		console.log(
			`${artifact.table}: ${validated.locale}/${artifact.fileName} validated`,
		);
	}
}

console.log("\n=== EMISSION ===");
console.log("All locales passed output validation.");
console.log(
	"Artifacts:",
	validatedOutputs.reduce(
		(total, output) => total + output.artifacts.length,
		0,
	),
);

await emitJsonArtifacts(validatedOutputs);

console.log("\n=== COMPILATION PASSED ===");
console.log("Locales:", LOCALES.join(", "));
