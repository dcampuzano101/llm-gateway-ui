"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface ResponseHeadersViewerProps {
  headers: Record<string, string>;
}

export function ResponseHeadersViewer({ headers }: ResponseHeadersViewerProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const headerEntries = Object.entries(headers).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  return (
    <div className="border border-mulesoft/20 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between text-sm font-medium text-mulesoft/70 hover:text-mulesoft hover:bg-mulesoft/5 transition-colors"
      >
        <span>View All Response Headers ({headerEntries.length})</span>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </button>
      {isExpanded && (
        <div className="border-t border-mulesoft/20 max-h-64 overflow-y-auto">
          <table className="w-full text-xs font-mono">
            <tbody>
              {headerEntries.map(([key, value]) => (
                <tr
                  key={key}
                  className={`border-b border-mulesoft/10 ${
                    key.startsWith("x-llm-proxy") ? "bg-blue-50" : ""
                  }`}
                >
                  <td className="px-4 py-2 font-semibold text-mulesoft whitespace-nowrap align-top">
                    {key}
                  </td>
                  <td className="px-4 py-2 text-mulesoft/70 break-all">
                    {value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
