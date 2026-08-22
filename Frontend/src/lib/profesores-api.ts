import { authStore } from "@/lib/auth-store";
import type { TipoCedula } from "@/lib/contact-format";

export type EstadoProfesor = "Activo" | "Inactivo";

export type Profesor = {
  id: number;
  tipo_cedula: TipoCedula;
  cedula: string;
  nombre: string;
  especialidad: string;
  correo: string;
  telefono: string;
  estado: EstadoProfesor;
  qr_value: string;
};

export type ProfesorPayload = Omit<Profesor, "id" | "qr_value">;

export type ProfesorList = {
  items: Profesor[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type CuentaDocente = {
  existe: boolean;
  activa: boolean;
  cambio_password_pendiente: boolean;
  password_temporal?: string | null;
};

const API_URL = import.meta.env.VITE_API_URL ?? "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    if (response.status === 401) {
      authStore.expireSession();
    }
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? "No se pudo completar la operación");
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export const profesoresApi = {
  list: (search = "", page = 1, pageSize = 8) =>
    request<ProfesorList>(
      `/profesores?search=${encodeURIComponent(search)}&page=${page}&page_size=${pageSize}`,
    ),
  me: () => request<Profesor>("/profesores/me"),
  create: (payload: ProfesorPayload) =>
    request<Profesor>("/profesores", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: number, payload: ProfesorPayload) =>
    request<Profesor>(`/profesores/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  toggleStatus: (id: number) => request<Profesor>(`/profesores/${id}/estado`, { method: "PATCH" }),
  remove: (id: number) => request<void>(`/profesores/${id}`, { method: "DELETE" }),
  account: (id: number) => request<CuentaDocente>(`/profesores/${id}/cuenta`),
  createAccount: (id: number) => request<CuentaDocente>(`/profesores/${id}/cuenta`, { method: "POST" }),
  resetPassword: (id: number) => request<CuentaDocente>(`/profesores/${id}/cuenta/reset-password`, { method: "POST" }),
  toggleAccount: (id: number) => request<CuentaDocente>(`/profesores/${id}/cuenta/estado`, { method: "PATCH" }),
};
