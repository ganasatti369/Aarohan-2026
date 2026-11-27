import { createFileRoute } from "@tanstack/react-router";
import { DashboardView } from "@/components/agri/dashboard-view";
import { pageHead } from "@/lib/agri-shared";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "From Seed to Harvest, Every Decision Smarter",
      "Jay Kisan helps Indian farmers scan crops, get voice AI advice in Telugu, Hindi and English, track weather & soil moisture, and plan harvest & pesticides.",
    ),
  component: DashboardView,
});
