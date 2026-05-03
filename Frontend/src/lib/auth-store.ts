import { useSyncExternalStore } from "react";

export type Role = "docente" | "directora" | "ti";

type AuthState = {
  role: Role | null;
  user: string | null;
};

let state: AuthState = { role: null, user: null };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export const authStore = {
  getState: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  login: (role: Role, user = "Usuario") => {
    state = { role, user };
    emit();
  },
  logout: () => {
    state = { role: null, user: null };
    emit();
  },
};

export function useAuth() {
  return useSyncExternalStore(
    authStore.subscribe,
    authStore.getState,
    authStore.getState,
  );
}
