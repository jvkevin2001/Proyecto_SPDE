import { useState, type FormEvent } from "react";
import { User, Lock, ArrowRight, GraduationCap } from "lucide-react";
import { authStore } from "@/lib/auth-store";
import { formatCedula, type TipoCedula } from "@/lib/contact-format";

const KIOSKO_CREDENTIALS = { cedula: "1-0000-0003", password: "Kiosko2026!" };

export function Login() {
  const [cedula, setCedula] = useState("");
  const [tipoCedula, setTipoCedula] = useState<TipoCedula>("nacional");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authStore.login(cedula, password, tipoCedula);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async () => {
    const credentials = KIOSKO_CREDENTIALS;
    setTipoCedula("nacional");
    setCedula(credentials.cedula);
    setPassword(credentials.password);
    setError("");
    setLoading(true);
    try {
      await authStore.login(credentials.cedula, credentials.password, "nacional");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Columna izquierda — Brand */}
      <div
        className="relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex"
        style={{ background: "var(--gradient-brand)" }}
      >
        {/* Patrón sutil */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* Glow decorativo */}
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />

        {/* Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/5 backdrop-blur">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-sm font-medium tracking-wide text-white/80">
            ESCUELA IZTARÚ
          </span>
        </div>

        {/* Centro */}
        <div className="relative z-10 max-w-md">
          <h1 className="text-5xl font-light leading-tight tracking-tight">
            Escuela Pública
            <br />
            <span className="font-semibold">Iztarú</span>
          </h1>
          <div className="mt-6 h-px w-16 bg-white/30" />
          <p className="mt-6 text-base font-light tracking-wide text-white/70">
            Plataforma de Gestión Institucional
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs tracking-wider text-white/40">
          © {new Date().getFullYear()} · Sistema Integrado de Asistencia
        </div>
      </div>

      {/* Columna derecha — Formulario */}
      <div className="flex items-center justify-center bg-white px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          {/* Branding móvil */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Escuela Iztarú
              </p>
              <p className="text-xs text-slate-500">
                Plataforma de Gestión Institucional
              </p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-800">
              Iniciar Sesión
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Ingrese sus credenciales institucionales para acceder al sistema.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="tipo-cedula" className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Tipo de identificación
              </label>
              <select
                id="tipo-cedula"
                value={tipoCedula}
                onChange={(e) => {
                  setTipoCedula(e.target.value as TipoCedula);
                  setCedula("");
                  setError("");
                }}
                className="w-full rounded-md border border-transparent bg-slate-50 px-3 py-3 text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-600"
              >
                <option value="nacional">Cédula nacional</option>
                <option value="dimex">DIMEX</option>
                <option value="pasaporte">Pasaporte</option>
              </select>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="cedula"
                className="text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                {tipoCedula === "nacional" ? "Cédula" : tipoCedula === "dimex" ? "Número DIMEX" : "Pasaporte"}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="cedula"
                  type="text"
                  value={cedula}
                  onChange={(e) => setCedula(formatCedula(e.target.value, tipoCedula))}
                  placeholder={tipoCedula === "nacional" ? "1-2345-6789" : tipoCedula === "dimex" ? "11 o 12 dígitos" : "A1234567"}
                  autoComplete="username"
                  inputMode={tipoCedula === "pasaporte" ? "text" : "numeric"}
                  required
                  className="w-full rounded-md border border-transparent bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-transparent focus:bg-white focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Contraseña
                </label>
                <button
                  type="button"
                  className="text-xs font-medium text-blue-700 hover:text-blue-800"
                >
                  ¿Olvidó su contraseña?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-transparent bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-transparent focus:bg-white focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-md bg-blue-700 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Validando…" : "Ingresar"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>

          {/* Único acceso público permitido: kiosko de marcación */}
          <div className="mt-8">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs uppercase tracking-wider text-slate-400">
                acceso institucional
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="mt-4">
              <button
                disabled={loading}
                onClick={() => void quickLogin()}
                className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-700 disabled:opacity-60"
              >
                Abrir Kiosko TI
              </button>
            </div>
          </div>

          <p className="mt-10 text-center text-xs text-slate-400">
            Acceso restringido a personal autorizado.
          </p>
        </div>
      </div>
    </div>
  );
}
