import {
	buildPublishedTsvUrl,
	type WorkbookConfig,
} from "../../config/workbooks.js";
import type { ManifestEntry } from "../../schemas/source/sheet-manifest.schema.js";
import { fetchTsv } from "../fetcher.js";
import { parseTsv } from "../tsv-parser.js";
import { parseManifest } from "./parser.js";

export async function loadManifest(
	workbook: WorkbookConfig,
): Promise<ManifestEntry[]> {
	const url = buildPublishedTsvUrl(workbook.baseUrl);
	const raw = await fetchTsv(url, workbook.name, "Manifest");
	const parsed = parseTsv(raw);

	return parseManifest(parsed);
}
