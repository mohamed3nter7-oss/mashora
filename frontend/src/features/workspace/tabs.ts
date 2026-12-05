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

// Order follows the lawyer's journey (User Flow §4). Only "files" is live in W1.
export const TABS: { key: TabKey; icon: LucideIcon; live: boolean }[] = [
  { key: "files", icon: FileStack, live: true },
  { key: "summary", icon: ScrollText, live: false },
  { key: "timeline", icon: CalendarClock, live: false },
  { key: "legal", icon: Scale, live: false },
  { key: "analysis", icon: BookOpenText, live: false },
  { key: "ask", icon: MessageCircleQuestion, live: false },
  { key: "notes", icon: NotebookPen, live: false },
  { key: "history", icon: History, live: false },
];
