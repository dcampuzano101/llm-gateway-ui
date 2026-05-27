import type { LLMGatewayConfig } from "./defaults";

const CODE = "Code";
const FINANCE = "Finance";
const PROMPT_GUARD = "Prompt Guard";

function parsePromptList(raw: string | undefined): string[] | null {
  if (raw === undefined || raw === null) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const v = JSON.parse(trimmed) as unknown;
    if (Array.isArray(v) && v.every((x) => typeof x === "string" && x.length > 0)) {
      return v as string[];
    }
  } catch {
    console.warn(
      "[llm-gateway] Ignoring invalid NEXT_PUBLIC_LLM_GATEWAY_PROMPTS_* (expected a JSON array of strings)"
    );
  }
  return null;
}

export function applyEnvExamplePromptOverrides(
  config: LLMGatewayConfig
): LLMGatewayConfig {
  if (typeof process === "undefined") return config;

  const byCategory: Record<string, string[] | null> = {
    [CODE]: parsePromptList(process.env.NEXT_PUBLIC_LLM_GATEWAY_PROMPTS_CODE),
    [FINANCE]: parsePromptList(
      process.env.NEXT_PUBLIC_LLM_GATEWAY_PROMPTS_FINANCE
    ),
    [PROMPT_GUARD]: parsePromptList(
      process.env.NEXT_PUBLIC_LLM_GATEWAY_PROMPTS_PROMPT_GUARD
    ),
  };

  let anyOverride = false;
  const examplePrompts = config.examplePrompts.map((group) => {
    const replacement = byCategory[group.category];
    if (replacement && replacement.length > 0) {
      anyOverride = true;
      return { ...group, prompts: replacement };
    }
    return group;
  });

  if (!anyOverride) return config;
  return { ...config, examplePrompts };
}
