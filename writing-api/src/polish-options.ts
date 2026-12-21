export const supportedStyles = ["natural", "professional", "concise"] as const;

// Quality names are cost/quality tiers; they are not strict latency guarantees.
export const qualityToModel = {
  cheap: "gpt-6-luna",
  balanced: "gpt-6.1-terra",
  quality: "gpt-6.2-sol",
} as const;

export const maxTextCharacters = 8_000;
export const maxNoteCharacters = 1_000;
export const openaiTimeoutMs = 20_000;
export const overallTimeoutMs = 30_000;

export type PolishStyle = (typeof supportedStyles)[number];
export type PolishQuality = keyof typeof qualityToModel;
export type PolishModel = (typeof qualityToModel)[PolishQuality];

export const reasoningByModel = {
  [qualityToModel.cheap]: "none",
  [qualityToModel.balanced]: "none",
  [qualityToModel.quality]: "medium",
} as const satisfies Record<PolishModel, "none" | "medium">;

export function isSupportedQuality(value: unknown): value is PolishQuality {
  return typeof value === "string" && Object.hasOwn(qualityToModel, value);
}

export const qualityModelFallbacks = {
  cheap: [qualityToModel.cheap],
  balanced: [qualityToModel.balanced, qualityToModel.cheap],
  quality: [qualityToModel.quality, qualityToModel.balanced, qualityToModel.cheap],
} as const satisfies Record<PolishQuality, readonly PolishModel[]>;

export const styleGuidance: Record<PolishStyle, string> = {
  natural: "Make the text clear, natural, friendly, and concise without changing the tone more than necessary.",
  professional: "Make the text more professional and work-appropriate while keeping it clear and practical.",
  concise: "Make the text shorter while preserving the original meaning and important details.",
};
