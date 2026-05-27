import { z } from "zod";

const modelPriceSchema = z.object({
  input: z.number(),
  output: z.number(),
});

const baselinePricingSchema = z.object({
  input: z.number(),
  output: z.number(),
  comparedToLabel: z.string(),
});

export const lucideIconNameSchema = z.enum([
  "Code",
  "DollarSign",
  "ShieldAlert",
  "Sparkles",
  "Route",
  "Send",
  "Loader2",
  "BarChart3",
  "TrendingUp",
  "Shield",
]);

export type LucideIconName = z.infer<typeof lucideIconNameSchema>;

export const llmGatewayConfigPartialSchema = z
  .object({
    emptyState: z
      .object({
        title: z.string(),
        description: z.string(),
      })
      .partial()
      .optional(),
    routingLegend: z
      .array(
        z.object({
          label: z.string(),
          targetLabel: z.string().optional(),
          badgeClass: z.string().optional(),
        })
      )
      .optional(),
    examplePrompts: z
      .array(
        z.object({
          category: z.string(),
          icon: z.string(),
          colorClass: z.string(),
          prompts: z.array(z.string()),
        })
      )
      .optional(),
    instructions: z.array(z.string()).optional(),
    inputPlaceholder: z.string().optional(),
    footerHint: z.string().optional(),
    loadingMessage: z.string().optional(),
    modelPricing: z.record(modelPriceSchema).optional(),
    baselinePricing: baselinePricingSchema.optional(),
  })
  .passthrough();

export type LLMGatewayConfigPartial = z.infer<
  typeof llmGatewayConfigPartialSchema
>;
