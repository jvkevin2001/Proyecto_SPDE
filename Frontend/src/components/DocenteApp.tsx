import { useEffect, useState } from "react";
import {
  QrCode,
  Users,
  ScanLine,
  X,
  LogOut,
  Check,
  Save,
  UserRound,
  Loader2,
} from "lucide-react";
import { authStore } from "@/lib/auth-store";
import { profesoresApi, type Profesor } from "@/lib/profesores-api";
import { ProfesorQRCard } from "./ProfesorQRCard";

type Tab = "perfil" | "reloj" | "aula";
type Status = "presente" | "ausente" | "tardia" | null;

const MOCK_STUDENTS = [
  { id: 1, name: "Ana Sofía Rodríguez" },
  { id: 2, name: "Mateo Jiménez Vargas" },
  { id: 3, name: "Valentina Mora Soto" },
  { id: 4, name: "Sebastián Quesada Ureña" },
  { id: 5, name: "Isabella Campos León" },
];

const todayLabel = new Intl.DateTimeFormat("es-CR", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

export function DocenteApp() {
  const [tab, setTab] = useState<Tab>("perfil");
  const [scanning, setScanning] = useState(false);
  const [attendance, setAttendance] = useState<Record<number, Status>>({});
  const [profile, setProfile] = useState<Profesor | null>(null);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    profesoresApi.me().then(setProfile).catch((error) => {
      setProfileError(error instanceof Error ? error.message : "No se pudo cargar el perfil");
    });
  }, []);

  const setStatus = (id: number, status: Status) => {
    setAttendance((prev) => ({ ...prev, [id]: prev[id] === status ? null : status }));
  };

  return (
    <div className="relative min-h-screen bg-slate-50">
      {/* Top bar minimal */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-slate-50/80 px-5 pb-3 pt-5 backdrop-blur-md">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Escuela Iztarú
          </p>
          <h1 className="text-lg font-bold text-slate-900">
            {tab === "perfil" ? "Mi Perfil" : tab === "reloj" ? "Mi Reloj" : "Mi Aula"}
          </h1>
        </div>
        <button
          onClick={() => void authStore.logout()}
          aria-label="Cerrar sesión"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm ring-1 ring-slate-100 transition active:scale-95"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-md px-5 pb-40 pt-2">
        {tab === "perfil" ? <PerfilView profile={profile} error={profileError} /> : tab === "reloj" ? <RelojView onScan={() => setScanning(true)} /> : (
          <AulaView attendance={attendance} setStatus={setStatus} />
        )}
      </main>

      {/* FAB Save (only visible on Aula) */}
      {tab === "aula" && (
        <div className="fixed inset-x-0 bottom-20 z-30 mx-auto max-w-md px-5">
          <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 py-4 text-base font-semibold text-white shadow-[0_10px_30px_-10px_rgb(29_78_216/0.6)] transition active:scale-[0.98] hover:bg-blue-800">
            <Save className="h-5 w-5" />
            Guardar Asistencia
          </button>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-100 bg-white shadow-[0_-8px_24px_-8px_rgb(15_23_42/0.08)]">
        <div className="mx-auto flex max-w-md items-center justify-around px-6 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <NavItem
            active={tab === "perfil"}
            label="Mi Perfil"
            icon={<UserRound className="h-6 w-6" />}
            onClick={() => setTab("perfil")}
          />
          <NavItem
            active={tab === "reloj"}
            label="Mi Reloj"
            icon={<QrCode className="h-6 w-6" />}
            onClick={() => setTab("reloj")}
          />
          <NavItem
            active={tab === "aula"}
            label="Mi Aula"
            icon={<Users className="h-6 w-6" />}
            onClick={() => setTab("aula")}
          />
        </div>
      </nav>

      {/* Scanner overlay */}
      {scanning && <ScannerOverlay onClose={() => setScanning(false)} />}
    </div>
  );
}

function PerfilView({ profile, error }: { profile: Profesor | null; error: string }) {
  if (error) {
    return <div className="mt-4 rounded-2xl bg-rose-50 p-5 text-sm text-rose-700">{error}</div>;
  }
  if (!profile) {
    return <div className="flex justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-blue-700" /></div>;
  }
  return <div className="mt-4"><ProfesorQRCard profesor={profile} /></div>;
}

function NavItem({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-2 transition ${
        active ? "text-blue-700" : "text-slate-400"
      }`}
    >
      {icon}
      <span className={`text-[11px] font-semibold tracking-wide ${active ? "text-blue-700" : "text-slate-500"}`}>
        {label}
      </span>
    </button>
  );
}

function RelojView({ onScan }: { onScan: () => void }) {
  return (
    <div className="mt-4 space-y-5">
      <div className="rounded-3xl bg-white p-7 shadow-[0_4px_24px_-12px_rgb(15_23_42/0.12)] ring-1 ring-slate-100">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <QrCode className="h-10 w-10" strokeWidth={1.5} />
        </div>
        <h2 className="mt-5 text-center text-xl font-bold text-slate-900">
          Registra tu marca
        </h2>
        <p className="mt-2 text-center text-sm leading-relaxed text-slate-500">
          Escanea el código QR ubicado en la recepción para registrar tu entrada
          o salida del centro educativo.
        </p>

        <button
          onClick={onScan}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-4 text-base font-semibold text-white shadow-md transition active:scale-[0.98] hover:bg-blue-800"
        >
          <ScanLine className="h-5 w-5" />
          Escanear QR
        </button>
      </div>

      <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-100">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Última marca
        </p>
        <p className="mt-1.5 text-base font-semibold text-slate-900">
          Entrada · 7:02 AM
        </p>
        <p className="text-sm text-slate-500">Hoy, {todayLabel}</p>
      </div>
    </div>
  );
}

function ScannerOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950">
      <div className="flex items-center justify-between px-5 pt-6 text-white">
        <span className="text-sm font-medium">Escaneando…</span>
        <button
          onClick={onClose}
          aria-label="Cerrar escáner"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur transition active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center px-8">
        <div className="relative aspect-square w-full max-w-xs">
          {/* Viewfinder corners */}
          <span className="absolute left-0 top-0 h-10 w-10 rounded-tl-2xl border-l-[3px] border-t-[3px] border-blue-500" />
          <span className="absolute right-0 top-0 h-10 w-10 rounded-tr-2xl border-r-[3px] border-t-[3px] border-blue-500" />
          <span className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-2xl border-b-[3px] border-l-[3px] border-blue-500" />
          <span className="absolute bottom-0 right-0 h-10 w-10 rounded-br-2xl border-b-[3px] border-r-[3px] border-blue-500" />
          {/* Scanning line */}
          <span className="pointer-events-none absolute inset-x-6 top-1/2 h-0.5 animate-pulse rounded-full bg-blue-500/80 shadow-[0_0_20px_rgb(59_130_246/0.8)]" />
        </div>
      </div>

      <p className="px-8 pb-12 text-center text-sm text-slate-400">
        Centra el código QR dentro del marco para registrar tu marca.
      </p>
    </div>
  );
}

function AulaView({
  attendance,
  setStatus,
}: {
  attendance: Record<number, Status>;
  setStatus: (id: number, status: Status) => void;
}) {
  const presentes = Object.values(attendance).filter((s) => s === "presente").length;

  return (
    <div className="mt-4 space-y-4">
      <div className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Sección 1°</h2>
          <p className="text-xs capitalize text-slate-500">{todayLabel}</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
          <Check className="h-3.5 w-3.5" />
          {presentes}/{MOCK_STUDENTS.length}
        </div>
      </div>

      <ul className="space-y-3">
        {MOCK_STUDENTS.map((s) => (
          <li
            key={s.id}
            className="rounded-2xl border border-slate-100 bg-white p-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
                {s.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </div>
              <p className="flex-1 text-sm font-semibold text-slate-800">{s.name}</p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <Pill
                label="Presente"
                active={attendance[s.id] === "presente"}
                tone="green"
                onClick={() => setStatus(s.id, "presente")}
              />
              <Pill
                label="Ausente"
                active={attendance[s.id] === "ausente"}
                tone="red"
                onClick={() => setStatus(s.id, "ausente")}
              />
              <Pill
                label="Tardía"
                active={attendance[s.id] === "tardia"}
                tone="amber"
                onClick={() => setStatus(s.id, "tardia")}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Pill({
  label,
  active,
  tone,
  onClick,
}: {
  label: string;
  active: boolean;
  tone: "green" | "red" | "amber";
  onClick: () => void;
}) {
  const activeStyles: Record<typeof tone, string> = {
    green: "bg-emerald-50 border-emerald-200 text-emerald-700",
    red: "bg-rose-50 border-rose-200 text-rose-700",
    amber: "bg-amber-50 border-amber-200 text-amber-700",
  };

  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-2 py-2 text-xs font-semibold transition active:scale-95 ${
        active
          ? activeStyles[tone]
          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
      }`}
    >
      {label}
    </button>
  );
}
