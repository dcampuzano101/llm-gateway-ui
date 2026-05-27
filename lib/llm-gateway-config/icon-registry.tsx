import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Code,
  DollarSign,
  Loader2,
  Route,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { LucideIconName } from "./schema";

const REGISTRY: Record<LucideIconName, LucideIcon> = {
  Code,
  DollarSign,
  ShieldAlert,
  Sparkles,
  Route,
  Send,
  Loader2,
  BarChart3,
  TrendingUp,
  Shield,
};

export function getLucideIcon(name: LucideIconName): LucideIcon {
  return REGISTRY[name] ?? Code;
}
