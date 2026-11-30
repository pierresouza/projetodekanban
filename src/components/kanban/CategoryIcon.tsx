"use client";

import {
  Dumbbell,
  BookOpen,
  Briefcase,
  Utensils,
  AlarmClock,
  Sparkles,
  Heart,
  Wallet,
  Music,
  Code2,
  Home,
  Target,
  Coffee,
  Tag,
} from "lucide-react";
import type { CategoryIconKey } from "@/types/kanban";

export function CategoryIcon({
  icon,
  className = "h-3.5 w-3.5",
}: {
  icon: CategoryIconKey | string;
  className?: string;
}) {
  switch (icon) {
    case "dumbbell":
    case "academia":
      return <Dumbbell className={className} />;
    case "book":
    case "estudos":
      return <BookOpen className={className} />;
    case "briefcase":
    case "trabalho":
      return <Briefcase className={className} />;
    case "utensils":
    case "alimentacao":
      return <Utensils className={className} />;
    case "alarm":
    case "hora_de_acordar":
      return <AlarmClock className={className} />;
    case "heart":
      return <Heart className={className} />;
    case "wallet":
      return <Wallet className={className} />;
    case "music":
      return <Music className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "home":
      return <Home className={className} />;
    case "target":
      return <Target className={className} />;
    case "coffee":
      return <Coffee className={className} />;
    case "tag":
      return <Tag className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
