"use client";

import {
  Dumbbell,
  BookOpen,
  Briefcase,
  Utensils,
  AlarmClock,
  Sparkles,
} from "lucide-react";
import type { TaskCategory } from "@/types/kanban";

export function CategoryIcon({
  category,
  className = "h-3.5 w-3.5",
}: {
  category: TaskCategory;
  className?: string;
}) {
  switch (category) {
    case "academia":
      return <Dumbbell className={className} />;
    case "estudos":
      return <BookOpen className={className} />;
    case "trabalho":
      return <Briefcase className={className} />;
    case "alimentacao":
      return <Utensils className={className} />;
    case "hora_de_acordar":
      return <AlarmClock className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
