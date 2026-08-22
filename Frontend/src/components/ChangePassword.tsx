import { useState, type FormEvent } from "react";
import { KeyRound, Loader2, LogOut } from "lucide-react";
import { authStore } from "@/lib/auth-store";

export function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) return setError("Las contraseñas nuevas no coinciden");
    setLoading(true);
    setError("");
    try {
      await authStore.changePassword(currentPassword, newPassword);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo cambiar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-100">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><KeyRound className="h-6 w-6" /></div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Crea tu contraseña</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">Por seguridad debes reemplazar la contraseña temporal antes de continuar.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <PasswordField label="Contraseña temporal" value={currentPassword} onChange={setCurrentPassword} />
          <PasswordField label="Nueva contraseña" value={newPassword} onChange={setNewPassword} minLength={12} />
          <PasswordField label="Confirmar nueva contraseña" value={confirmPassword} onChange={setConfirmPassword} minLength={12} />
          {error && <p className="rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 font-semibold text-white disabled:opacity-60">{loading && <Loader2 className="h-4 w-4 animate-spin" />}Guardar contraseña</button>
        </form>
        <button onClick={() => void authStore.logout()} className="mt-4 flex w-full items-center justify-center gap-2 py-2 text-sm text-slate-500"><LogOut className="h-4 w-4" />Cerrar sesión</button>
      </div>
    </div>
  );
}

function PasswordField({ label, value, onChange, minLength = 8 }: { label: string; value: string; onChange: (value: string) => void; minLength?: number }) {
  return <label className="block space-y-1.5 text-sm font-medium text-slate-700">{label}<input required minLength={minLength} type="password" value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>;
}
