import { useEffect, useState } from "react";
import { GraduationCap, LogOut, LogIn, LogOut as LogOutIcon } from "lucide-react";
import { authStore } from "@/lib/auth-store";

const REFRESH_SECONDS = 30;

type Mode = "entrada" | "salida";

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function formatTime(d: Date) {
  return d.toLocaleTimeString("es-CR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function formatDate(d: Date) {
  return d.toLocaleDateString("es-CR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// SVG-only mock QR — clean, crisp, looks like a real QR
function MockQR() {
  // Deterministic "random" matrix
  const size = 25;
  const cells: boolean[] = [];
  for (let i = 0; i < size * size; i++) {
    // pseudo-random pattern based on indices
    const x = i % size;
    const y = Math.floor(i / size);
    const v = (x * 928371 + y * 12345 + x * y * 7) % 7;
    cells.push(v < 3);
  }

  const isFinder = (x: number, y: number) => {
    const inBox = (cx: number, cy: number) =>
      x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
    return inBox(0, 0) || inBox(size - 7, 0) || inBox(0, size - 7);
  };

  const finderCell = (x: number, y: number) => {
    const local = (cx: number, cy: number) => {
      const lx = x - cx;
      const ly = y - cy;
      // 7x7 outer ring
      if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
      // 3x3 inner block
      if (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) return true;
      return false;
    };
    if (x < 7 && y < 7) return local(0, 0);
    if (x >= size - 7 && y < 7) return local(size - 7, 0);
    if (x < 7 && y >= size - 7) return local(0, size - 7);
    return false;
  };

  const cellSize = 12;
  const dim = size * cellSize;

  return (
    <svg
      viewBox={`0 0 ${dim} ${dim}`}
      className="h-full w-full"
      shapeRendering="crispEdges"
      aria-label="Código QR de asistencia"
    >
      <rect width={dim} height={dim} fill="white" />
      {cells.map((on, i) => {
        const x = i % size;
        const y = Math.floor(i / size);
        if (isFinder(x, y)) {
          return finderCell(x, y) ? (
            <rect
              key={i}
              x={x * cellSize}
              y={y * cellSize}
              width={cellSize}
              height={cellSize}
              fill="oklch(0.21 0.04 265)"
            />
          ) : null;
        }
        if (!on) return null;
        return (
          <rect
            key={i}
            x={x * cellSize + 1}
            y={y * cellSize + 1}
            width={cellSize - 2}
            height={cellSize - 2}
            rx={2}
            fill="oklch(0.21 0.04 265)"
          />
        );
      })}
    </svg>
  );
}

function ProgressRing({ progress }: { progress: number }) {
  // progress: 0..1 (remaining)
  const size = 560;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - progress);
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
      viewBox={`0 0 ${size} ${size}`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="oklch(0.92 0.012 250)"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="oklch(0.45 0.18 260)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        fill="none"
        style={{ transition: "stroke-dashoffset 1s linear" }}
      />
    </svg>
  );
}

export function KioskoTI() {
  const now = useClock();
  const [mode, setMode] = useState<Mode>("entrada");
  const [secondsLeft, setSecondsLeft] = useState(REFRESH_SECONDS);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? REFRESH_SECONDS : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const progress = secondsLeft / REFRESH_SECONDS;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header oscuro */}
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-6 py-5 sm:px-10">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xl font-semibold tracking-tight sm:text-2xl">
                Escuela Pública Iztarú
              </span>
              <span className="text-xs uppercase tracking-[0.18em] text-slate-400">
                Plataforma de Gestión Institucional
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden flex-col items-end leading-tight sm:flex">
              <span className="font-mono text-3xl font-light tabular-nums tracking-wider text-white sm:text-4xl">
                {formatTime(now)}
              </span>
              <span className="text-xs capitalize text-slate-400">
                {formatDate(now)}
              </span>
            </div>
            <button
              onClick={() => void authStore.logout()}
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
              aria-label="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Cuerpo */}
      <main className="flex flex-1 flex-col items-center justify-start gap-10 px-6 py-10 sm:py-12">
        {/* Segmented control */}
        <div
          role="tablist"
          aria-label="Modo de registro"
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm"
        >
          {([
            { id: "entrada", label: "Registro de Entrada", Icon: LogIn },
            { id: "salida", label: "Registro de Salida", Icon: LogOutIcon },
          ] as const).map(({ id, label, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={[
                  "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all sm:px-7 sm:py-3 sm:text-base",
                  active
                    ? "bg-blue-700 text-white shadow-md"
                    : "bg-transparent text-slate-700 hover:text-slate-900",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Tarjeta QR */}
        <section className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl ring-1 ring-slate-100 sm:p-12">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 ring-1 ring-slate-200">
              <span
                className={[
                  "h-2 w-2 rounded-full",
                  mode === "entrada" ? "bg-blue-700" : "bg-slate-900",
                ].join(" ")}
              />
              {mode === "entrada" ? "Modo Entrada" : "Modo Salida"}
            </span>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[440px]">
            <ProgressRing progress={progress} />
            <div className="absolute inset-6 rounded-2xl bg-white p-4 ring-1 ring-slate-100 sm:inset-8 sm:p-6">
              <MockQR />
            </div>
          </div>

          <div className="mt-10 text-center">
            <p className="text-xl font-semibold text-slate-800 sm:text-2xl">
              Escanea para registrar tu marca
            </p>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Actualizando en{" "}
              <span className="font-mono font-semibold text-slate-700 tabular-nums">
                {secondsLeft.toString().padStart(2, "0")}s
              </span>
            </p>
          </div>
        </section>

        {/* Pie discreto */}
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
          Conexión segura · Sistema de Asistencia
        </p>
      </main>
    </div>
  );
}
