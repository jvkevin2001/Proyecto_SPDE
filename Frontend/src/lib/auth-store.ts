import { useSyncExternalStore } from "react";
import type { TipoCedula } from "@/lib/contact-format";

export type Role = "docente" | "directora" | "ti";
export type AuthUser = { id: number; cedula: string; nombre: string; rol: Role; must_change_password: boolean };
type AuthState = { role: Role | null; user: string | null; profile: AuthUser | null; loading: boolean };

const API_URL = import.meta.env.VITE_API_URL ?? "/api";
let state: AuthState = { role: null, user: null, profile: null, loading: true };
const listeners = new Set<() => void>();

function emit(next: AuthState) {
  state = next;
  listeners.forEach((listener) => listener());
}

async function authRequest(path: string, options?: RequestInit): Promise<AuthUser | null> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? "No se pudo validar la sesión");
  }
  return response.status === 204 ? null : response.json();
}

function setUser(profile: AuthUser | null) {
  emit({ profile, role: profile?.rol ?? null, user: profile?.nombre ?? null, loading: false });
}

export const authStore = {
  getState: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  initialize: async () => {
    try { setUser(await authRequest("/auth/me")); } catch { setUser(null); }
  },
  login: async (cedula: string, password: string, tipoCedula: TipoCedula = "nacional") => {
    setUser(await authRequest("/auth/login", { method: "POST", body: JSON.stringify({ tipo_cedula: tipoCedula, cedula, password }) }));
  },
  logout: async () => {
    try { await authRequest("/auth/logout", { method: "POST" }); } finally { setUser(null); }
  },
  changePassword: async (currentPassword: string, newPassword: string) => {
    setUser(await authRequest("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    }));
  },
  expireSession: () => setUser(null),
};

export function useAuth() {
  return useSyncExternalStore(authStore.subscribe, authStore.getState, authStore.getState);
}
