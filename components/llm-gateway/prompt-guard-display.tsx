"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert } from "lucide-react";

interface PromptGuardDisplayProps {
  error: string;
  topic: string;
  score: number;
}

export function PromptGuardDisplay({
  error,
  topic,
  score,
}: PromptGuardDisplayProps) {
  const scorePercent = Math.round(score * 100);

  return (
    <Card className="border-red-300 bg-red-50 overflow-hidden">
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 rounded-lg">
            <ShieldAlert className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-red-900">Request Blocked</h3>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-xs font-medium text-red-700 uppercase tracking-wide">
              Matched Topic
            </span>
            <div className="mt-1">
              <Badge variant="destructive" className="text-sm">
                {topic}
              </Badge>
            </div>
          </div>
          <div>
            <span className="text-xs font-medium text-red-700 uppercase tracking-wide">
              Similarity Score
            </span>
            <div className="mt-1 flex items-center gap-2">
              <div className="flex-1 h-3 bg-red-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 rounded-full transition-all duration-500"
                  style={{ width: `${scorePercent}%` }}
                />
              </div>
              <span className="text-sm font-bold text-red-900">
                {score.toFixed(3)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
