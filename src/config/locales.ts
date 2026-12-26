export const LOCALES = ["en", "vi"] as const; // "th", "zh"

export type Locale = (typeof LOCALES)[number];
