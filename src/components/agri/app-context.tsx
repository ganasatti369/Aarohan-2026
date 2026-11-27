import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import {
  createConversation,
  listConversations,
  readLanguage,
  removeConversation,
  saveLanguage,
} from "@/lib/history.functions";
import {
  defaultFarmProfile,
  farmProfileSchema,
  isFarmProfileComplete,
  languageSchema,
  messageSchema,
  type FarmProfile,
  type FarmThread,
  type Language,
  type ScanHistoryItem,
} from "@/lib/agri-shared";
import { z } from "zod";
import { toast } from "sonner";

const PROFILE_STORAGE_KEY = "jaykisan_farm_profile_v1";
const SCAN_HISTORY_STORAGE_KEY = "jaykisan_scan_history_v1";
const LANGUAGE_STORAGE_KEY = "jaykisan_language_v1";

type AppState = {
  user: User | null;
  ready: boolean;
  threads: FarmThread[];
  loading: boolean;
  historyError: string | null;
  language: Language;
  setLanguage: (v: Language) => void;
  profile: FarmProfile;
  isProfileComplete: boolean;
  saveProfile: (next: FarmProfile) => void;
  scanHistory: ScanHistoryItem[];
  activeScanId: string | null;
  activeScan: ScanHistoryItem | null;
  selectScan: (id: string | null) => void;
  addScanHistory: (item: ScanHistoryItem) => void;
  deleteScanHistory: (id: string) => void;
  clearScanHistory: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  newThread: () => Promise<string>;
  deleteThread: (id: string) => Promise<void>;
  updateThread: (thread: FarmThread) => void;
  refresh: () => void;
  authOpen: boolean;
  setAuthOpen: (v: boolean) => void;
};

const AppContext = createContext<AppState | null>(null);

function readStoredProfile(): FarmProfile {
  if (typeof window === "undefined") return defaultFarmProfile;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return defaultFarmProfile;
    const parsed = farmProfileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : defaultFarmProfile;
  } catch {
    return defaultFarmProfile;
  }
}

function readStoredLanguage(fallback: Language): Language {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = languageSchema.safeParse(raw);
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

function readStoredScans(): ScanHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SCAN_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScanHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [language, setLanguageState] = useState<Language>("English");
  const [profile, setProfile] = useState<FarmProfile>(defaultFarmProfile);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [activeScanId, setActiveScanId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [guests, setGuests] = useState<FarmThread[]>([]);
  const [authOpen, setAuthOpen] = useState(false);

  const list = useServerFn(listConversations);
  const create = useServerFn(createConversation);
  const remove = useServerFn(removeConversation);
  const getLanguage = useServerFn(readLanguage);
  const savePreference = useServerFn(saveLanguage);
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedProfile = readStoredProfile();
    setProfile(storedProfile);
    setLanguageState(readStoredLanguage(storedProfile.language));
    setScanHistory(readStoredScans());
  }, []);

  useEffect(() => {
    let alive = true;
    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (alive) {
          setUser(data.user);
          setReady(true);
        }
      })
      .catch(() => {
        if (alive) setReady(true);
      });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setUser(session?.user ?? null);
        setReady(true);
        setAuthOpen(false);
        queryClient.removeQueries({ queryKey: ["farmer-history"] });
        queryClient.removeQueries({ queryKey: ["farmer-language"] });
      }
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [queryClient]);

  const history = useQuery({
    queryKey: ["farmer-history", user?.id],
    enabled: ready && Boolean(user),
    queryFn: async () => {
      const rows = await list();
      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        updated_at: row.updated_at,
        messages: z.array(messageSchema).parse(row.messages),
      }));
    },
  });

  const preference = useQuery({
    queryKey: ["farmer-language", user?.id],
    enabled: ready && Boolean(user),
    queryFn: () => getLanguage(),
  });

  useEffect(() => {
    if (preference.data) {
      const value = languageSchema.safeParse(preference.data);
      if (value.success) setLanguageState(value.data);
    }
  }, [preference.data]);

  const persistScanHistory = useCallback((items: ScanHistoryItem[]) => {
    if (typeof window === "undefined") return;
    try {
      const compact = items.slice(0, 25).map((item) => ({
        ...item,
        imageUrl: item.imageUrl && item.imageUrl.length < 300000 ? item.imageUrl : undefined,
      }));
      window.localStorage.setItem(SCAN_HISTORY_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      /* ignore quota limits */
    }
  }, []);

  const setLanguage = useCallback(
    (value: Language) => {
      setLanguageState(value);
      setProfile((prev) => {
        const updated = { ...prev, language: value };
        if (typeof window !== "undefined") {
          window.localStorage.setItem(LANGUAGE_STORAGE_KEY, value);
          window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
      if (user)
        void savePreference({ data: { language: value } }).catch(() =>
          toast.error("Your language could not be saved. Please try again."),
        );
    },
    [user, savePreference],
  );

  const saveProfile = useCallback(
    (next: FarmProfile) => {
      const parsed = farmProfileSchema.parse(next);
      setProfile(parsed);
      setLanguageState(parsed.language);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(parsed));
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, parsed.language);
      }
      if (user) {
        void savePreference({ data: { language: parsed.language } }).catch(() => {
          /* silent sync fallback */
        });
      }
    },
    [user, savePreference],
  );

  const addScanHistory = useCallback(
    (item: ScanHistoryItem) => {
      setScanHistory((prev) => {
        const next = [item, ...prev.filter((p) => p.id !== item.id)].slice(0, 25);
        persistScanHistory(next);
        return next;
      });
      setActiveScanId(item.id);
    },
    [persistScanHistory],
  );

  const selectScan = useCallback((id: string | null) => {
    setActiveScanId(id);
  }, []);

  const deleteScanHistory = useCallback(
    (id: string) => {
      setScanHistory((prev) => {
        const next = prev.filter((item) => item.id !== id);
        persistScanHistory(next);
        return next;
      });
      setActiveScanId((curr) => (curr === id ? null : curr));
    },
    [persistScanHistory],
  );

  const clearScanHistory = useCallback(() => {
    setScanHistory([]);
    setActiveScanId(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SCAN_HISTORY_STORAGE_KEY);
    }
  }, []);

  const refresh = useCallback(() => {
    if (user) void queryClient.invalidateQueries({ queryKey: ["farmer-history", user.id] });
  }, [user, queryClient]);

  const newThread = async () => {
    const id = crypto.randomUUID();
    const thread: FarmThread = {
      id,
      title: "New farming question",
      messages: [],
      updated_at: new Date().toISOString(),
    };
    if (user) {
      await create({ data: { id } });
      queryClient.setQueryData<FarmThread[]>(["farmer-history", user.id], (old) => [
        thread,
        ...(old ?? []),
      ]);
    } else setGuests((old) => [thread, ...old]);
    return id;
  };

  const deleteThread = async (id: string) => {
    if (user) {
      await remove({ data: { id } });
      queryClient.setQueryData<FarmThread[]>(["farmer-history", user.id], (old) =>
        (old ?? []).filter((t) => t.id !== id),
      );
    } else setGuests((old) => old.filter((t) => t.id !== id));
  };

  const updateThread = (thread: FarmThread) => {
    const replace = (old: FarmThread[]) => [thread, ...old.filter((t) => t.id !== thread.id)];
    if (user)
      queryClient.setQueryData<FarmThread[]>(["farmer-history", user.id], (old) =>
        replace(old ?? []),
      );
    else setGuests(replace);
  };

  const activeScan = scanHistory.find((item) => item.id === activeScanId) ?? null;

  return (
    <AppContext.Provider
      value={{
        user,
        ready,
        threads: user ? (history.data ?? []) : guests,
        loading: !ready || Boolean(user && history.isPending),
        historyError: history.error?.message ?? null,
        language,
        setLanguage,
        profile,
        isProfileComplete: isFarmProfileComplete(profile),
        saveProfile,
        scanHistory,
        activeScanId,
        activeScan,
        selectScan,
        addScanHistory,
        deleteScanHistory,
        clearScanHistory,
        sidebarOpen,
        setSidebarOpen,
        newThread,
        deleteThread,
        updateThread,
        refresh,
        authOpen,
        setAuthOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAgri() {
  const value = useContext(AppContext);
  if (!value) throw new Error("Jay Kisan provider is missing");
  return value;
}
