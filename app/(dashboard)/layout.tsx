import type { ReactNode } from "react";
import { AdminShell } from "@/components/AdminShell";
import { RecipeProvider } from "@/components/RecipeStore";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <RecipeProvider><AdminShell>{children}</AdminShell></RecipeProvider>;
}
