import { Link, useLocation } from "@tanstack/react-router";
import { LayoutDashboard, FlaskConical, UserCircle2 } from "lucide-react";
import { useAgri } from "./app-context";
import { getUiCopy } from "@/lib/i18n";

export function BottomNav() {
  const { language } = useAgri();
  const copy = getUiCopy(language);
  const pathname = useLocation({ select: (l) => l.pathname });

  const isDashboard = pathname === "/" || pathname === "/dashboard";
  const isPesticides = pathname === "/pesticides" || pathname === "/tips";
  const isProfile = pathname === "/profile";

  const tabs = [
    {
      to: "/dashboard" as const,
      label: copy.navDashboard,
      icon: LayoutDashboard,
      active: isDashboard,
    },
    {
      to: "/pesticides" as const,
      label: copy.navPesticides,
      icon: FlaskConical,
      active: isPesticides,
    },
    {
      to: "/profile" as const,
      label: copy.navProfile,
      icon: UserCircle2,
      active: isProfile,
    },
  ];

  return (
    <nav
      aria-label="Primary bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/98 backdrop-blur shadow-[0_-4px_20px_rgba(20,50,30,0.08)]"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-3 h-[68px] px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl my-1.5 mx-1 transition-colors text-xs sm:text-sm font-semibold ${
                tab.active
                  ? "bg-secondary text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              }`}
            >
              <Icon
                className={`size-5 sm:size-6 ${tab.active ? "stroke-[2.4]" : "stroke-[1.9]"}`}
              />
              <span className="leading-none">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
