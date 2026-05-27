"use client";

import { useMemo } from "react";
import type { LLMUsage, LLMCostInfo } from "@/types";
import type {
  LLMGatewayBaselinePricing,
  LLMGatewayModelPrice,
} from "@/lib/llm-gateway-config/defaults";
import { Card } from "@/components/ui/card";

const FALLBACK_PER_MILLION = { input: 0.15, output: 0.6 };

function stripModelVersion(
  model: string,
  pricing: Record<string, LLMGatewayModelPrice>
): string {
  for (const key of Object.keys(pricing)) {
    if (model.startsWith(key)) return key;
  }
  return model;
}

export function calculateCost(
  usage: LLMUsage,
  model: string,
  modelPricing: Record<string, LLMGatewayModelPrice>,
  baseline: LLMGatewayBaselinePricing
): LLMCostInfo {
  const baseModel = stripModelVersion(model, modelPricing);
  const pricing = modelPricing[baseModel] || FALLBACK_PER_MILLION;

  const inputCost = (usage.prompt_tokens / 1_000_000) * pricing.input;
  const outputCost = (usage.completion_tokens / 1_000_000) * pricing.output;
  const totalCost = inputCost + outputCost;

  const baselineCost =
    (usage.prompt_tokens / 1_000_000) * baseline.input +
    (usage.completion_tokens / 1_000_000) * baseline.output;

  const savingsPercent =
    baselineCost > 0 ? ((baselineCost - totalCost) / baselineCost) * 100 : 0;

  return {
    inputCost,
    outputCost,
    totalCost,
    savingsPercent,
    comparedTo: baseline.comparedToLabel,
  };
}

interface UsageDisplayProps {
  usage: LLMUsage;
  model: string;
  modelPricing: Record<string, LLMGatewayModelPrice>;
  baselinePricing: LLMGatewayBaselinePricing;
}

export function UsageDisplay({
  usage,
  model,
  modelPricing,
  baselinePricing,
}: UsageDisplayProps) {
  const cost = useMemo(
    () => calculateCost(usage, model, modelPricing, baselinePricing),
    [usage, model, modelPricing, baselinePricing]
  );

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-mulesoft">Usage & Cost</h3>

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-emerald-50 border-emerald-200">
          <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">
            Input Tokens
          </div>
          <div className="text-3xl font-bold text-emerald-900 mt-1">
            {usage.prompt_tokens.toLocaleString()}
          </div>
        </Card>
        <Card className="p-4 bg-emerald-50 border-emerald-200">
          <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">
            Output Tokens
          </div>
          <div className="text-3xl font-bold text-emerald-900 mt-1">
            {usage.completion_tokens.toLocaleString()}
          </div>
        </Card>
        <Card className="p-4 bg-emerald-50 border-emerald-200">
          <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">
            Total Tokens
          </div>
          <div className="text-3xl font-bold text-emerald-900 mt-1">
            {usage.total_tokens.toLocaleString()}
          </div>
        </Card>
      </div>

      <div className="space-y-1">
        <p className="text-sm text-foreground">
          <span className="font-medium">Approximate Cost:</span>{" "}
          <span className="font-semibold">${cost.totalCost.toFixed(6)}</span>
        </p>
        <p className="text-sm font-medium text-emerald-700">
          Cost Savings: {cost.savingsPercent.toFixed(1)}% vs {cost.comparedTo}
        </p>
        <p className="text-xs text-muted-foreground italic">
          Cost calculated based on standard pricing. Actual cost may vary.
        </p>
      </div>
    </div>
  );
}
