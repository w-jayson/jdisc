import { create } from "zustand";
import { saveAppSettings } from "../services/desktop/settingsService";
import type { AuthSession } from "../services/desktop/types";
import { useDesktopSettingsStore } from "./desktopSettingsStore";

const EXPIRATION_SKEW_MS = 30_000;

export function isSessionExpired(
  session: AuthSession | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!session || !session.accessToken) {
    return true;
  }
  const expiresAtMs = Date.parse(session.expiresAt);
  if (Number.isNaN(expiresAtMs)) {
    return true;
  }
  return expiresAtMs <= nowMs + EXPIRATION_SKEW_MS;
}

interface AuthState {
  session: AuthSession | null;
  sessionNotice: string | null;
  setSession: (session: AuthSession | null) => Promise<void>;
  clearSessionNotice: () => void;
  expireSession: (reason?: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  sessionNotice: null,
  setSession: async (session) => {
    set({ session, sessionNotice: null });
    const desktopStore = useDesktopSettingsStore.getState();
    desktopStore.setAuthSession(session);
    const updated = useDesktopSettingsStore.getState().settings;
    await saveAppSettings(updated);
  },
  clearSessionNotice: () => set({ sessionNotice: null }),
  expireSession: async (reason = "Sua sessão expirou. Faça login novamente.") => {
    set({ session: null, sessionNotice: reason });
    const desktopStore = useDesktopSettingsStore.getState();
    desktopStore.setAuthSession(null);
    const updated = useDesktopSettingsStore.getState().settings;
    await saveAppSettings(updated);
  },
  logout: async () => {
    set({ session: null, sessionNotice: null });
    const desktopStore = useDesktopSettingsStore.getState();
    desktopStore.setAuthSession(null);
    const updated = useDesktopSettingsStore.getState().settings;
    await saveAppSettings(updated);
  },
}));
