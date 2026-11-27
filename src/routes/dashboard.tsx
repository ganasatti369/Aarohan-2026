import { createFileRoute } from "@tanstack/react-router";
import { DashboardView } from "@/components/agri/dashboard-view";
import { pageHead } from "@/lib/agri-shared";

export const Route = createFileRoute("/dashboard")({
  head: () =>
    pageHead(
      "Farmer Dashboard",
      "Scan your crop, ask voice AI in Telugu, Hindi or English, and view live soil moisture, disease guidance, and mandi forecasts.",
    ),
  component: DashboardView,
});
