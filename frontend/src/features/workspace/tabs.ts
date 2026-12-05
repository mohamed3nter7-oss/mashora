import {
  BookOpenText,
  CalendarClock,
  FileStack,
  History,
  MessageCircleQuestion,
  NotebookPen,
  Scale,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

export type TabKey = "files" | "summary" | "timeline" | "legal" | "analysis" | "ask" | "notes" | "history";

// Order follows the lawyer's journey (User Flow §4). Files, Summary and Timeline are live (W2).
export const TABS: { key: TabKey; icon: LucideIcon; live: boolean }[] = [
  { key: "files", icon: FileStack, live: true },
  { key: "summary", icon: ScrollText, live: true },
  { key: "timeline", icon: CalendarClock, live: true },
  { key: "legal", icon: Scale, live: false },
  { key: "analysis", icon: BookOpenText, live: false },
  { key: "ask", icon: MessageCircleQuestion, live: false },
  { key: "notes", icon: NotebookPen, live: false },
  { key: "history", icon: History, live: false },
];
