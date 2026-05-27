"use client";

import { useState, useRef, useEffect } from "react";
import { LLMProxyResponse, ProxyMetadata } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Send,
  Loader2,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  Route,
} from "lucide-react";
import { formatTime } from "@/lib/utils";
import { UsageDisplay } from "./usage-display";
import { PromptGuardDisplay } from "./prompt-guard-display";
import { ResponseHeadersViewer } from "./response-headers-viewer";
import { MarkdownResponse } from "./markdown-response";
import {
  DEFAULT_LLM_GATEWAY_CONFIG,
  type LLMGatewayConfig,
} from "@/lib/llm-gateway-config/defaults";
import {
  mergeLlmGatewayConfig,
  configUrl,
} from "@/lib/llm-gateway-config/merge-config";
import { applyEnvExamplePromptOverrides } from "@/lib/llm-gateway-config/env-prompts";
import { getLucideIcon } from "@/lib/llm-gateway-config/icon-registry";

function parseProxyMetadata(headers: Record<string, string>): ProxyMetadata | null {
  const provider = headers["x-llm-proxy-llm-provider"];
  const model = headers["x-llm-proxy-llm-model"];

  if (!provider && !model) return null;

  const routingMsg = headers["x-llm-proxy-semantic-routing-success"] || "";
  const guardMsg = headers["x-llm-proxy-semantic-guard-success"] || "";

  const topicMatch = routingMsg.match(/'([^']+)' topic/);
  const topicScoreMatch = routingMsg.match(/Score: ([\d.]+)/);
  const guardScoreMatch = guardMsg.match(/Score: ([\d.]+)/);

  return {
    provider: provider || "unknown",
    model: model || "unknown",
    routingType: headers["x-llm-proxy-routing-type"] || "unknown",
    isFallback: headers["x-llm-proxy-routing-fallback"] === "true",
    routingMessage: routingMsg,
    guardMessage: guardMsg,
    guardScore: guardScoreMatch ? parseFloat(guardScoreMatch[1]) : 0,
    topic: topicMatch ? topicMatch[1] : "unknown",
    topicScore: topicScoreMatch ? parseFloat(topicScoreMatch[1]) : 0,
  };
}

export function LLMGatewayClient() {
  const [uiConfig, setUiConfig] = useState<LLMGatewayConfig>(() =>
    applyEnvExamplePromptOverrides(DEFAULT_LLM_GATEWAY_CONFIG)
  );
  const [endpoint, setEndpoint] = useState(
    () => process.env.NEXT_PUBLIC_LLM_PROXY_ENDPOINT ?? ""
  );
  const [clientId, setClientId] = useState(
    () => process.env.NEXT_PUBLIC_LLM_GATEWAY_CLIENT_ID ?? ""
  );
  const [clientSecret, setClientSecret] = useState(
    () => process.env.NEXT_PUBLIC_LLM_GATEWAY_CLIENT_SECRET ?? ""
  );
  const [showSecret, setShowSecret] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState<LLMProxyResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const responseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(configUrl(), { cache: "no-store" });
        if (!res.ok) return;
        const json: unknown = await res.json();
        if (!cancelled) {
          setUiConfig(
            applyEnvExamplePromptOverrides(mergeLlmGatewayConfig(json))
          );
        }
      } catch {
        /* keep current config (defaults + env) */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSend = async () => {
    if (!prompt.trim() || !endpoint || !clientId || !clientSecret) return;

    setIsLoading(true);
    setResponse(null);

    try {
      const res = await fetch("/api/llm-proxy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint,
          clientId,
          clientSecret,
          messages: [{ role: "user", content: prompt.trim() }],
        }),
      });

      const data: LLMProxyResponse = await res.json();
      setResponse(data);

      setTimeout(() => {
        responseRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      setResponse({
        status: 500,
        statusText: "Network Error",
        headers: {},
        data: { error: String(error) },
        time: 0,
        isBlocked: false,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExampleClick = (text: string) => {
    setPrompt(text);
  };

  const metadata = response ? parseProxyMetadata(response.headers) : null;
  const usage = response?.data?.usage;
  const assistantContent = response?.data?.choices?.[0]?.message?.content;
  const isBlocked =
    response?.isBlocked ||
    (response?.status === 403 && response?.data?.error?.includes?.("deny list"));
  const isSuccess = response && response.status >= 200 && response.status < 300;

  return (
    <div className="h-full flex overflow-hidden">
      <div className="w-80 border-r flex-shrink-0 flex flex-col bg-gray-50/50 overflow-hidden">
        <ScrollArea className="flex-1">
          <div className="p-5 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-mulesoft flex items-center gap-2 mb-3">
                <Route className="h-4 w-4" />
                Settings
              </h3>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-mulesoft/70">
                    LLM Proxy Endpoint URL
                  </Label>
                  <Input
                    value={endpoint}
                    onChange={(e) => setEndpoint(e.target.value)}
                    placeholder="https://..."
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-mulesoft/70">Client ID</Label>
                  <Input
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    placeholder="Enter Client ID"
                    className="text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-mulesoft/70">
                    Client Secret
                  </Label>
                  <div className="relative">
                    <Input
                      type={showSecret ? "text" : "password"}
                      value={clientSecret}
                      onChange={(e) => setClientSecret(e.target.value)}
                      placeholder="Enter Client Secret"
                      className="text-xs font-mono pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-mulesoft/50 hover:text-mulesoft"
                    >
                      {showSecret ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold text-mulesoft mb-2">
                Instructions
              </h3>
              <ol className="text-xs text-mulesoft/70 space-y-1.5 list-decimal list-inside">
                {uiConfig.instructions.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold text-mulesoft flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4" />
                Example Prompts
              </h3>
              <div className="space-y-4">
                {uiConfig.examplePrompts.map((group) => {
                  const Icon = getLucideIcon(group.icon);
                  return (
                    <div key={group.category}>
                      <div className="flex items-center gap-1.5 mb-2">
                        <Icon className="h-3.5 w-3.5" />
                        <span className="text-xs font-semibold text-mulesoft/80">
                          {group.category}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {group.prompts.map((p, idx) => (
                          <button
                            key={`${group.category}-${idx}`}
                            type="button"
                            onClick={() => handleExampleClick(p)}
                            className={`w-full text-left text-xs px-3 py-2 rounded-md border transition-colors ${group.colorClass}`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div
          className="p-4 border-b flex-shrink-0"
          style={{ borderColor: "#00034B" }}
        >
          <Label className="text-mulesoft font-semibold mb-2 block">
            Prompt
          </Label>
          <div className="flex gap-3">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={uiConfig.inputPlaceholder}
              className="flex-1 min-h-[80px] resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  handleSend();
                }
              }}
            />
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                onClick={handleSend}
                disabled={
                  isLoading || !prompt.trim() || !clientId || !clientSecret
                }
                className="bg-mulesoft hover:bg-mulesoft/90 text-white h-full min-w-[120px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Request
                  </>
                )}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5">
            {uiConfig.footerHint}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="p-4 space-y-4" ref={responseRef}>
            {!response && !isLoading && (
              <Card className="border-mulesoft">
                <CardContent className="p-8">
                  <div className="text-center space-y-3">
                    <div className="flex justify-center">
                      <div className="p-3 bg-mulesoft/10 rounded-full">
                        <Route className="h-8 w-8 text-mulesoft" />
                      </div>
                    </div>
                    <p className="text-lg font-medium text-mulesoft">
                      {uiConfig.emptyState.title}
                    </p>
                    <p className="text-sm text-mulesoft/70 max-w-md mx-auto">
                      {uiConfig.emptyState.description}
                    </p>
                    <div className="flex justify-center flex-wrap gap-2 pt-2">
                      {uiConfig.routingLegend.map((item, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className={item.badgeClass ?? "text-xs"}
                        >
                          {item.label}
                          {item.targetLabel ? (
                            <>
                              {" "}
                              <ArrowRight className="h-3 w-3 mx-1 inline" />{" "}
                              {item.targetLabel}
                            </>
                          ) : null}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {isLoading && (
              <Card className="border-mulesoft">
                <CardContent className="p-8">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-mulesoft" />
                    <p className="text-sm text-mulesoft/70">
                      {uiConfig.loadingMessage}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {response && isBlocked && (
              <PromptGuardDisplay
                error={
                  response.data?.error || "Request blocked by prompt guard"
                }
                topic={response.data?.topic || "Deny List"}
                score={response.data?.score || 0}
              />
            )}

            {response && isSuccess && (
              <>
                {metadata && (
                  <Card className="border-mulesoft/30 bg-mulesoft/5">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <Route className="h-4 w-4 text-mulesoft" />
                          <span className="text-sm font-medium text-mulesoft">
                            Routed to{" "}
                            <span className="font-bold">{metadata.topic}</span>{" "}
                            topic
                          </span>
                          {metadata.isFallback && (
                            <Badge variant="outline" className="text-xs">
                              Fallback
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            Score: {metadata.topicScore.toFixed(2)}
                          </Badge>
                          {metadata.guardScore > 0 && (
                            <Badge
                              variant="outline"
                              className="text-xs text-emerald-700 border-emerald-300"
                            >
                              Guard: {metadata.guardScore.toFixed(2)} (passed)
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-xs">
                            {formatTime(response.time)}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {assistantContent && (
                  <Card className="border-mulesoft">
                    <CardContent className="p-5">
                      <MarkdownResponse content={assistantContent} />
                    </CardContent>
                  </Card>
                )}

                {usage && metadata && (
                  <Card className="border-mulesoft/30">
                    <CardContent className="p-5">
                      <UsageDisplay
                        usage={usage}
                        model={metadata.model}
                        modelPricing={uiConfig.modelPricing}
                        baselinePricing={uiConfig.baselinePricing}
                      />
                    </CardContent>
                  </Card>
                )}

                {metadata && (
                  <Card className="border-mulesoft/30">
                    <CardContent className="p-5">
                      <h3 className="text-lg font-semibold text-mulesoft mb-4">
                        Proxy Metadata
                      </h3>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Provider
                          </span>
                          <p className="text-2xl font-bold text-foreground mt-1">
                            {metadata.provider}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Model
                          </span>
                          <p className="text-2xl font-bold text-foreground mt-1">
                            {metadata.model}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {response.headers &&
                  Object.keys(response.headers).length > 0 && (
                    <ResponseHeadersViewer headers={response.headers} />
                  )}
              </>
            )}

            {response &&
              !isSuccess &&
              !isBlocked &&
              response.status !== undefined && (
                <Card className="border-destructive">
                  <CardContent className="p-5">
                    <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded">
                      <p className="text-sm font-medium">
                        Error {response.status} {response.statusText}
                      </p>
                      <pre className="text-xs font-mono mt-2 whitespace-pre-wrap">
                        {JSON.stringify(response.data, null, 2)}
                      </pre>
                    </div>
                  </CardContent>
                </Card>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
