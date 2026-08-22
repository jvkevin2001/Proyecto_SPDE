import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Dashboard } from "@/components/Dashboard";
import { Login } from "@/components/Login";
import { ChangePassword } from "@/components/ChangePassword";
import { authStore, useAuth } from "@/lib/auth-store";
import "./styles.css";

function App() {
  const { role, profile, loading } = useAuth();
  useEffect(() => void authStore.initialize(), []);
  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">Validando sesión segura…</div>;
  }
  if (profile?.must_change_password) return <ChangePassword />;
  return role ? <Dashboard role={role} /> : <Login />;
}

const root = document.getElementById("root");
if (!root) throw new Error("No se encontró el contenedor principal de la aplicación");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
