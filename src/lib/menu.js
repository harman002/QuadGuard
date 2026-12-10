import { LayoutDashboard, ChartNoAxesCombined, ClipboardList, BellRing, FileText } from "lucide-react";

export const MENU = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Progress", path: "/progress", icon: ChartNoAxesCombined },
  { name: "Inspections", path: "/inspections", icon: ClipboardList },
  { name: "Alerts", path: "/alerts", icon: BellRing },
  { name: "Reports", path: "/reports", icon: FileText }
];
