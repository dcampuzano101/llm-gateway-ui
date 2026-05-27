"use client";

import dynamic from "next/dynamic";
import { Route } from "lucide-react";

const LLMGatewayClient = dynamic(
  () =>
    import("@/components/llm-gateway/llm-gateway-client").then(
      (m) => m.LLMGatewayClient
    ),
  { ssr: false }
);

export default function Home() {
  return (
    <div className="h-screen flex flex-col">
      <header className="border-b px-6 py-3 flex items-center gap-3 bg-white flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-mulesoft/10 rounded-md">
            <Route className="h-5 w-5 text-mulesoft" />
          </div>
          <h1 className="text-lg font-bold text-mulesoft">
            MuleSoft LLM Gateway
          </h1>
        </div>
        <span className="text-sm text-mulesoft/60">
          Omni Gateway Semantic Routing
        </span>
      </header>
      <main className="flex-1 overflow-hidden">
        <LLMGatewayClient />
      </main>
    </div>
  );
}
