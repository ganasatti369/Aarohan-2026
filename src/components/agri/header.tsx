import { Link, useNavigate } from "@tanstack/react-router";
import {
  Menu,
  Plus,
  MessageCircle,
  ScanLine,
  Trash2,
  UserRound,
  LogOut,
  Sprout,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { primaryLanguages, type Language } from "@/lib/agri-shared";
import { getUiCopy } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { useAgri } from "./app-context";
import { Brand } from "./brand";
import { toast } from "sonner";

const languageLabels: Record<(typeof primaryLanguages)[number], string> = {
  Telugu: "తెలుగు",
  Hindi: "हिंदी",
  English: "English",
};

export function LanguageToggle() {
  const { language, setLanguage } = useAgri();
  return (
    <div
      role="group"
      aria-label="Language selector"
      className="inline-flex items-center rounded-full border border-border bg-muted/70 p-0.5 shadow-xs"
    >
      {primaryLanguages.map((lang) => {
        const active = language === lang;
        return (
          <button
            key={lang}
            type="button"
            onClick={() => setLanguage(lang as Language)}
            aria-pressed={active}
            className={`px-2 sm:px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground/80 hover:text-primary"
            }`}
          >
            {languageLabels[lang]}
          </button>
        );
      })}
    </div>
  );
}

export function Header() {
  const {
    user,
    language,
    threads,
    scanHistory,
    activeScanId,
    selectScan,
    deleteScanHistory,
    clearScanHistory,
    deleteThread,
    sidebarOpen,
    setSidebarOpen,
    setAuthOpen,
  } = useAgri();
  const navigate = useNavigate();
  const copy = getUiCopy(language);

  async function handleNewChat() {
    selectScan(null);
    setSidebarOpen(false);
    await navigate({ to: "/dashboard" });
  }

  async function handleOpenScan(id: string) {
    selectScan(id);
    setSidebarOpen(false);
    await navigate({ to: "/dashboard" });
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-card/95 backdrop-blur border-b border-border shadow-xs">
        <div className="max-w-5xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2">
          {/* Top-Left Hamburger Button */}
          <div className="flex items-center">
            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 rounded-xl border-border bg-background hover:bg-accent"
              aria-label="Open menu and scan history"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="size-5 text-foreground" />
            </Button>
          </div>

          {/* Center Jay Kisan Logo */}
          <div className="flex items-center justify-center">
            <Brand />
          </div>

          {/* Top-Right Language Switcher */}
          <div className="flex items-center justify-end">
            <LanguageToggle />
          </div>
        </div>
      </header>

      {/* Slide-out Left Sidebar (ChatGPT-style History) */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-[85vw] max-w-[330px] p-0 flex flex-col bg-card">
          <SheetHeader className="p-4 border-b border-border text-left">
            <SheetTitle className="flex items-center gap-2 text-primary text-lg font-extrabold">
              <Sprout className="size-5" />
              Jay Kisan
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {copy.tagline}
            </SheetDescription>
          </SheetHeader>

          <div className="p-3 border-b border-border">
            <Button
              size="lg"
              className="w-full h-12 rounded-xl text-base font-semibold justify-start gap-2.5"
              onClick={() => void handleNewChat()}
            >
              <Plus className="size-5" />
              {copy.newChat}
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            <div>
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {copy.historyTitle}
                </span>
                {scanHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={clearScanHistory}
                    className="text-xs text-muted-foreground hover:text-destructive underline cursor-pointer"
                  >
                    {copy.clearHistory}
                  </button>
                )}
              </div>

              {scanHistory.length === 0 && threads.length === 0 ? (
                <p className="text-sm text-muted-foreground px-2 py-4 leading-relaxed">
                  {copy.noHistory}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {scanHistory.map((item) => {
                    const isActive = activeScanId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-2 rounded-xl px-2.5 py-2 border transition-colors ${
                          isActive
                            ? "bg-secondary border-primary/40"
                            : "bg-background/60 border-transparent hover:bg-muted"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => void handleOpenScan(item.id)}
                          className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                        >
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt=""
                              className="size-9 rounded-lg object-cover shrink-0 border border-border"
                            />
                          ) : (
                            <div className="size-9 rounded-lg bg-secondary text-primary grid place-items-center shrink-0">
                              <ScanLine className="size-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {item.decision?.crop ?? item.language} ·{" "}
                              {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => deleteScanHistory(item.id)}
                        >
                          <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                    );
                  })}

                  {threads.map((thread) => (
                    <div
                      key={thread.id}
                      className="flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-muted"
                    >
                      <Link
                        to="/chat/$threadId"
                        params={{ threadId: thread.id }}
                        search={{ mode: "text", question: "" }}
                        onClick={() => setSidebarOpen(false)}
                        className="flex-1 min-w-0 flex items-center gap-2.5 text-sm font-medium text-foreground"
                      >
                        <MessageCircle className="size-4 text-primary shrink-0" />
                        <span className="truncate">{thread.title}</span>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${thread.title}`}
                        onClick={() => void deleteThread(thread.id)}
                      >
                        <Trash2 className="size-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="p-3 border-t border-border bg-muted/40">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground truncate">
                  {user.email ?? "Signed in"}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void supabase.auth.signOut().then(({ error }) => {
                      if (error) toast.error("Could not sign out.");
                    });
                  }}
                >
                  <LogOut className="size-4 mr-1.5" />
                  Sign out
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-full h-11 justify-center gap-2"
                onClick={() => {
                  setSidebarOpen(false);
                  setAuthOpen(true);
                }}
              >
                <UserRound className="size-4" />
                Sign in to sync across devices
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
