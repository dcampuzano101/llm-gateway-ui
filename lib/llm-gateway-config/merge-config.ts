import {
  llmGatewayConfigPartialSchema,
  lucideIconNameSchema,
  type LucideIconName,
} from "./schema";
import {
  DEFAULT_LLM_GATEWAY_CONFIG,
  type LLMGatewayConfig,
  type LLMGatewayExamplePromptGroup,
} from "./defaults";

function coerceIcon(name: string): LucideIconName {
  const r = lucideIconNameSchema.safeParse(name);
  return r.success ? r.data : "Code";
}

function normalizeExamplePrompts(
  groups: Array<{
    category: string;
    icon: string;
    colorClass: string;
    prompts: string[];
  }>
): LLMGatewayExamplePromptGroup[] {
  return groups.map((g) => ({
    ...g,
    icon: coerceIcon(g.icon),
  }));
}

function mergeRecord<T extends Record<string, { input: number; output: number }>>(
  base: T,
  overlay?: Record<string, { input: number; output: number }>
): Record<string, { input: number; output: number }> {
  return { ...base, ...(overlay || {}) };
}

export function mergeLlmGatewayConfig(raw: unknown): LLMGatewayConfig {
  const parsed = llmGatewayConfigPartialSchema.safeParse(raw);
  if (!parsed.success) {
    console.warn(
      "[llm-gateway] Invalid llm-gateway.config.json:",
      parsed.error.flatten()
    );
    return DEFAULT_LLM_GATEWAY_CONFIG;
  }

  const p = parsed.data;

  return {
    emptyState: {
      ...DEFAULT_LLM_GATEWAY_CONFIG.emptyState,
      ...p.emptyState,
    },
    routingLegend: p.routingLegend ?? DEFAULT_LLM_GATEWAY_CONFIG.routingLegend,
    examplePrompts: p.examplePrompts
      ? normalizeExamplePrompts(p.examplePrompts)
      : DEFAULT_LLM_GATEWAY_CONFIG.examplePrompts,
    instructions: p.instructions ?? DEFAULT_LLM_GATEWAY_CONFIG.instructions,
    inputPlaceholder:
      p.inputPlaceholder ?? DEFAULT_LLM_GATEWAY_CONFIG.inputPlaceholder,
    footerHint: p.footerHint ?? DEFAULT_LLM_GATEWAY_CONFIG.footerHint,
    loadingMessage:
      p.loadingMessage ?? DEFAULT_LLM_GATEWAY_CONFIG.loadingMessage,
    modelPricing: mergeRecord(
      DEFAULT_LLM_GATEWAY_CONFIG.modelPricing,
      p.modelPricing
    ),
    baselinePricing: {
      ...DEFAULT_LLM_GATEWAY_CONFIG.baselinePricing,
      ...p.baselinePricing,
    },
  };
}

export function configUrl(): string {
  if (
    typeof process !== "undefined" &&
    process.env.NEXT_PUBLIC_LLM_GATEWAY_CONFIG_URL
  ) {
    return process.env.NEXT_PUBLIC_LLM_GATEWAY_CONFIG_URL;
  }
  return "/llm-gateway.config.json";
}
