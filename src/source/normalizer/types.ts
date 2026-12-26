import type { z } from "zod";

export type CellContext = {
	table: string;
	rowNumber: number;
	column: string;
};

export type CellParser = (raw: string, context: CellContext) => unknown;

export type NormalizationRule = {
	column: string;
	parse: CellParser;
	target?: string;
};

export type NormalizationRules = Record<string, NormalizationRule>;

export type ParsedTsvRow = {
	rowNumber: number;
	values: Record<string, string>;
};

export type ParsedTsv = {
	headers: string[];
	rows: ParsedTsvRow[];
};

export const OMIT = Symbol("OMIT");
export type OmitValue = typeof OMIT;

export type TableDefinition = {
	schema: z.ZodType;
	normalization: NormalizationRules;
};
