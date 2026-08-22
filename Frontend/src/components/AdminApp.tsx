import { useMemo, useState } from "react";
import {
  Home,
  GraduationCap,
  FileBarChart2,
  LogOut,
  UploadCloud,
  CheckCircle2,
  Users,
  UserPlus,
  CalendarDays,
  FileSpreadsheet,
  Loader2,
  TrendingUp,
  LayoutGrid,
  ArrowLeft,
  UserCog,
  Plus,
  ChevronRight,
  IdCard,
  Search,
  MoreVertical,
  Pencil,
  Clock,
  Power,
  ChevronLeft,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { authStore } from "@/lib/auth-store";
import { ProfesoresView } from "./ProfesoresView";

type View = "inicio" | "secciones" | "docentes" | "estudiantes" | "matricula" | "reportes";

const NAV: { id: View; label: string; icon: LucideIcon }[] = [
  { id: "inicio", label: "Inicio", icon: Home },
  { id: "secciones", label: "Secciones", icon: LayoutGrid },
  { id: "docentes", label: "Personal Docente", icon: IdCard },
  { id: "estudiantes", label: "Estudiantes", icon: Users },
  { id: "matricula", label: "Matrícula MEP", icon: GraduationCap },
  { id: "reportes", label: "Reportes", icon: FileBarChart2 },
];

export function AdminApp() {
  const [view, setView] = useState<View>("inicio");

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      {/* Sidebar */}
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-slate-900 text-slate-300">
        <div className="flex items-center gap-3 px-6 py-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Iztarú</p>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Panel Admin
            </p>
          </div>
        </div>

        <nav className="mt-4 flex-1 px-3">
          {NAV.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`relative mb-1 flex w-full items-center gap-3 rounded-r-md px-5 py-3 text-sm font-medium transition ${
                  active
                    ? "border-l-4 border-blue-500 bg-white/10 text-white"
                    : "border-l-4 border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/5 p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-xs font-semibold text-white">
              DR
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">Directora</p>
              <p className="truncate text-xs text-slate-400">admin@iztaru.cr</p>
            </div>
          </div>
          <button
            onClick={() => void authStore.logout()}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-x-hidden">
        <header className="flex items-center justify-between border-b border-slate-200/60 bg-white/60 px-12 py-6 backdrop-blur">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {NAV.find((n) => n.id === view)?.label}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-800">
              {view === "inicio" && "Resumen General"}
              {view === "secciones" && "Gestión Académica"}
              {view === "docentes" && "Directorio de Docentes"}
              {view === "estudiantes" && "Base de Datos de Estudiantes"}
              {view === "matricula" && "Actualización de Matrícula"}
              {view === "reportes" && "Generación de Reportes"}
            </h1>
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              ● Sistema en línea
            </span>
          </div>
        </header>

        <div className="p-12">
          {view === "inicio" && <InicioView />}
          {view === "secciones" && <SeccionesView />}
          {view === "docentes" && <ProfesoresView />}
          {view === "estudiantes" && <EstudiantesView />}
          {view === "matricula" && <MatriculaView />}
          {view === "reportes" && <ReportesView />}
        </div>
      </main>

      <Toaster position="bottom-right" />
    </div>
  );
}

/* -------------------- Inicio -------------------- */

function InicioView() {
  const stats = [
    { label: "Estudiantes activos", value: "342", icon: Users, trend: "+2.4%" },
    { label: "Docentes", value: "28", icon: UserPlus, trend: "+1" },
    { label: "Asistencia hoy", value: "94%", icon: TrendingUp, trend: "+3.1%" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <s.icon className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {s.trend}
              </span>
            </div>
            <p className="mt-6 text-3xl font-bold tracking-tight text-slate-800">
              {s.value}
            </p>
            <p className="mt-1 text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">Actividad reciente</h3>
        <p className="mt-1 text-sm text-slate-500">
          Últimas acciones realizadas en el sistema
        </p>
        <ul className="mt-6 divide-y divide-slate-100">
          {[
            "Matrícula MEP actualizada — hace 2 horas",
            "Reporte mensual generado — ayer",
            "15 nuevos estudiantes registrados — hace 3 días",
          ].map((item) => (
            <li key={item} className="flex items-center gap-3 py-4 text-sm text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* -------------------- Secciones -------------------- */

type Seccion = {
  id: string;
  nombre: string;
  docente: string;
  estudiantes: number;
};

const SECCIONES: Seccion[] = [
  { id: "preescolar", nombre: "Preescolar", docente: "María Jiménez", estudiantes: 18 },
  { id: "1-a", nombre: "1-A", docente: "Carlos Rodríguez", estudiantes: 25 },
  { id: "1-b", nombre: "1-B", docente: "Ana Vargas", estudiantes: 23 },
  { id: "2-a", nombre: "2-A", docente: "Luis Mora", estudiantes: 26 },
  { id: "2-b", nombre: "2-B", docente: "Patricia Solano", estudiantes: 24 },
  { id: "3-a", nombre: "3-A", docente: "Roberto Castro", estudiantes: 27 },
];

const ESTUDIANTES_MOCK: Record<string, { cedula: string; nombre: string; estado: "Activo" | "Inactivo" }[]> = {
  "1-a": [
    { cedula: "1-2345-6789", nombre: "Sofía Alvarado Ramírez", estado: "Activo" },
    { cedula: "1-2345-6790", nombre: "Mateo Brenes Quesada", estado: "Activo" },
    { cedula: "1-2345-6791", nombre: "Valentina Chinchilla Soto", estado: "Activo" },
    { cedula: "1-2345-6792", nombre: "Diego Espinoza Vargas", estado: "Activo" },
    { cedula: "1-2345-6793", nombre: "Isabella Fernández León", estado: "Inactivo" },
    { cedula: "1-2345-6794", nombre: "Sebastián Gómez Picado", estado: "Activo" },
    { cedula: "1-2345-6795", nombre: "Camila Herrera Ulate", estado: "Activo" },
  ],
};

function SeccionesView() {
  const [selected, setSelected] = useState<Seccion | null>(null);

  if (selected) {
    return <SeccionDetalle seccion={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
          Administra las secciones académicas del centro educativo. Selecciona una
          sección para ver los estudiantes asignados y gestionar su matrícula.
        </p>
        <button className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">
          <Plus className="h-4 w-4" />
          Nueva sección
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SECCIONES.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelected(s)}
            className="group rounded-xl border border-slate-100 bg-white p-7 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                {s.estudiantes} Estudiantes
              </span>
            </div>

            <p className="mt-6 text-2xl font-bold tracking-tight text-slate-800">
              {s.nombre}
            </p>

            <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
              <UserCog className="h-4 w-4 text-slate-400" />
              <span className="truncate">{s.docente}</span>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-blue-700">
              Ver detalle
              <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function SeccionDetalle({ seccion, onBack }: { seccion: Seccion; onBack: () => void }) {
  const estudiantes = ESTUDIANTES_MOCK[seccion.id] ?? [
    { cedula: "1-1111-1111", nombre: "Estudiante de ejemplo", estado: "Activo" as const },
    { cedula: "1-1111-1112", nombre: "Estudiante de ejemplo", estado: "Activo" as const },
    { cedula: "1-1111-1113", nombre: "Estudiante de ejemplo", estado: "Activo" as const },
  ];

  return (
    <div className="space-y-8">
      {/* Header detalle */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
            aria-label="Volver"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Detalle de sección
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-800">
              Sección {seccion.nombre}
            </h2>
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <UserCog className="h-4 w-4 text-slate-400" />
              <span>{seccion.docente}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <UserCog className="h-4 w-4" />
            Asignar Profesor
          </button>
          <button className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-100">
            <UploadCloud className="h-4 w-4" />
            Cargar Lista Excel
          </button>
          <button className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">
            <Plus className="h-4 w-4" />
            Agregar Estudiante
          </button>
        </div>
      </div>

      {/* Resumen rápido */}
      <div className="grid gap-6 md:grid-cols-3">
        <SectionStat label="Estudiantes" value={estudiantes.length.toString()} icon={Users} />
        <SectionStat
          label="Activos"
          value={estudiantes.filter((e) => e.estado === "Activo").length.toString()}
          icon={CheckCircle2}
        />
        <SectionStat label="Asistencia promedio" value="92%" icon={TrendingUp} />
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-8 py-5">
          <div>
            <h3 className="text-base font-semibold text-slate-800">
              Lista de estudiantes
            </h3>
            <p className="text-xs text-slate-500">
              {estudiantes.length} estudiantes matriculados en esta sección
            </p>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-8 py-4 w-12">#</th>
              <th className="px-4 py-4">Cédula</th>
              <th className="px-4 py-4">Nombre completo</th>
              <th className="px-4 py-4">Estado</th>
              <th className="px-8 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {estudiantes.map((e, i) => (
              <tr
                key={e.cedula}
                className="border-b border-slate-50 transition hover:bg-slate-50/60 last:border-0"
              >
                <td className="px-8 py-4 text-slate-400">{i + 1}</td>
                <td className="px-4 py-4 font-mono text-xs text-slate-600">
                  {e.cedula}
                </td>
                <td className="px-4 py-4 font-medium text-slate-800">{e.nombre}</td>
                <td className="px-4 py-4">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      e.estado === "Activo"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {e.estado}
                  </span>
                </td>
                <td className="px-8 py-4 text-right">
                  <button className="text-xs font-semibold text-blue-700 hover:underline">
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SectionStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-800">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </div>
      </div>
    </div>
  );
}

/* -------------------- Matrícula MEP -------------------- */

function MatriculaView() {
  const [uploaded, setUploaded] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  return (
    <div className="space-y-8">
      <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
        Sube el archivo oficial de matrícula proporcionado por el MEP. El sistema
        identificará automáticamente los registros nuevos y los actualizados.
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          setUploaded(true);
        }}
        onClick={() => setUploaded(true)}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white px-8 py-20 text-center transition ${
          dragOver
            ? "border-blue-500 bg-blue-50/40"
            : "border-slate-300 hover:border-blue-500"
        }`}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <UploadCloud className="h-8 w-8" strokeWidth={1.5} />
        </div>
        <h3 className="mt-6 text-lg font-semibold text-slate-800">
          Arrastra el archivo MEP aquí
        </h3>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          O haz clic para seleccionar el archivo .xlsx desde tu computadora.
          Tamaño máximo 10 MB.
        </p>
        <button
          type="button"
          className="mt-6 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
        >
          Seleccionar archivo
        </button>
      </div>

      {uploaded && (
        <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-semibold text-slate-800">
              Carga completada
            </h3>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <Metric label="Actualizados" value="120" tone="blue" />
            <Metric label="Nuevos" value="15" tone="emerald" />
            <Metric label="Sin cambios" value="207" tone="slate" />
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <button
              onClick={() => setUploaded(false)}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Descartar
            </button>
            <button className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">
              Confirmar actualización
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "blue" | "emerald" | "slate";
}) {
  const colors = {
    blue: "text-blue-700",
    emerald: "text-emerald-600",
    slate: "text-slate-700",
  };
  return (
    <div>
      <p className={`text-4xl font-bold tracking-tight ${colors[tone]}`}>{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

/* -------------------- Reportes -------------------- */

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

function ReportesView() {
  const [mes, setMes] = useState("Marzo");

  const handleGenerate = () => {
    toast(
      <div className="flex items-center gap-3">
        <Loader2 className="h-4 w-4 animate-spin text-blue-700" />
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Procesando registros en segundo plano…
          </p>
          <p className="text-xs text-slate-500">
            Reporte de {mes} estará listo en breve.
          </p>
        </div>
      </div>,
      { duration: 4000 },
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm lg:col-span-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">
              Reporte mensual de asistencia
            </h3>
            <p className="text-sm text-slate-500">
              Genera el archivo oficial en formato Excel para envío al MEP.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Mes a reportar
            </label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={mes}
                onChange={(e) => setMes(e.target.value)}
                className="w-full appearance-none rounded-md border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium text-slate-800 outline-none transition focus:border-transparent focus:bg-white focus:ring-2 focus:ring-blue-600"
              >
                {MESES.map((m) => (
                  <option key={m} value={m}>{m} 2026</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Generar Excel Oficial
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
        <h3 className="text-base font-semibold text-slate-800">Últimos reportes</h3>
        <ul className="mt-6 space-y-4">
          {["Febrero 2026", "Enero 2026", "Diciembre 2025"].map((m) => (
            <li
              key={m}
              className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-medium text-slate-800">{m}</p>
                <p className="text-xs text-slate-500">Generado el 02/03/2026</p>
              </div>
              <button className="text-xs font-semibold text-blue-700 hover:underline">
                Descargar
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* -------------------- Personal Docente -------------------- */

type Docente = {
  id: string;
  cedula: string;
  nombre: string;
  especialidad: string;
  estado: "Activo" | "Inactivo";
};

const DOCENTES: Docente[] = [
  { id: "1", cedula: "1-0876-0234", nombre: "María Jiménez Soto", especialidad: "Preescolar", estado: "Activo" },
  { id: "2", cedula: "1-0921-0445", nombre: "Carlos Rodríguez Mora", especialidad: "Matemáticas", estado: "Activo" },
  { id: "3", cedula: "2-0654-0789", nombre: "Ana Vargas Quesada", especialidad: "Español", estado: "Activo" },
  { id: "4", cedula: "1-1023-0567", nombre: "Luis Mora Brenes", especialidad: "Ciencias", estado: "Activo" },
  { id: "5", cedula: "3-0432-0876", nombre: "Patricia Solano León", especialidad: "Estudios Sociales", estado: "Inactivo" },
  { id: "6", cedula: "1-0789-0123", nombre: "Roberto Castro Picado", especialidad: "Educación Física", estado: "Activo" },
  { id: "7", cedula: "2-0345-0678", nombre: "Laura Hernández Ulate", especialidad: "Inglés", estado: "Activo" },
  { id: "8", cedula: "1-1156-0901", nombre: "Jorge Alvarado Rojas", especialidad: "Música", estado: "Activo" },
  { id: "9", cedula: "4-0234-0345", nombre: "Carmen Fernández Salas", especialidad: "Artes Plásticas", estado: "Inactivo" },
  { id: "10", cedula: "1-0567-0890", nombre: "Diego Espinoza Vargas", especialidad: "Informática", estado: "Activo" },
  { id: "11", cedula: "1-0998-0112", nombre: "Sofía Cordero Núñez", especialidad: "Religión", estado: "Activo" },
  { id: "12", cedula: "2-0776-0223", nombre: "Andrés Murillo Campos", especialidad: "Francés", estado: "Activo" },
  { id: "13", cedula: "1-0445-0334", nombre: "Verónica Salas Madrigal", especialidad: "Orientación", estado: "Activo" },
  { id: "14", cedula: "3-0334-0445", nombre: "Felipe Araya Vega", especialidad: "Matemáticas", estado: "Inactivo" },
  { id: "15", cedula: "1-0223-0556", nombre: "Daniela Quirós Granados", especialidad: "Español", estado: "Activo" },
];

const PAGE_SIZE = 8;

function LegacyDocentesView() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOCENTES;
    return DOCENTES.filter(
      (d) =>
        d.nombre.toLowerCase().includes(q) ||
        d.cedula.toLowerCase().includes(q) ||
        d.especialidad.toLowerCase().includes(q),
    );
  }, [query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  return (
    <div className="space-y-8">
      {/* Header acciones */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar por nombre, cédula o especialidad…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <UploadCloud className="h-4 w-4" />
            Importar Excel
          </button>
          <button className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">
            <Plus className="h-4 w-4" />
            Nuevo Docente
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-8 py-4">Cédula</th>
                <th className="px-4 py-4">Nombre completo</th>
                <th className="px-4 py-4">Especialidad</th>
                <th className="px-4 py-4">Estado</th>
                <th className="px-8 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((d) => (
                <tr key={d.id} className="transition hover:bg-slate-50/60">
                  <td className="px-8 py-4 font-mono text-xs text-slate-600">
                    {d.cedula}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                        {d.nombre
                          .split(" ")
                          .slice(0, 2)
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <span className="font-medium text-slate-800">{d.nombre}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{d.especialidad}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        d.estado === "Activo"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          d.estado === "Activo" ? "bg-emerald-500" : "bg-slate-400"
                        }`}
                      />
                      {d.estado}
                    </span>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        title="Editar"
                        className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        title="Ver horario"
                        className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Clock className="h-4 w-4" />
                      </button>
                      <div className="relative">
                        <button
                          title="Más opciones"
                          onClick={() =>
                            setOpenMenu(openMenu === d.id ? null : d.id)
                          }
                          className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                        {openMenu === d.id && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setOpenMenu(null)}
                            />
                            <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-lg border border-slate-100 bg-white py-1 shadow-lg">
                              <button className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50">
                                <Pencil className="h-3.5 w-3.5" />
                                Editar
                              </button>
                              <button className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50">
                                <Clock className="h-3.5 w-3.5" />
                                Ver horario
                              </button>
                              <div className="my-1 border-t border-slate-100" />
                              <button className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50">
                                <Power className="h-3.5 w-3.5" />
                                Inactivar
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-sm text-slate-500">
                    No se encontraron docentes con ese criterio.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/40 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Mostrando{" "}
            <span className="font-semibold text-slate-700">
              {filtered.length === 0 ? 0 : start + 1}–{start + visible.length}
            </span>{" "}
            de <span className="font-semibold text-slate-700">{filtered.length}</span> docentes
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Anterior
            </button>
            {Array.from({ length: totalPages }).map((_, i) => {
              const n = i + 1;
              const active = n === currentPage;
              return (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`min-w-[32px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-blue-700 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {n}
                </button>
              );
            })}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Siguiente
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- Estudiantes -------------------- */

type Estudiante = {
  id: string;
  cedula: string;
  nombre: string;
  grado: string;
  seccion: string;
  estado: "Activo" | "Inactivo";
};

const ESTUDIANTES_GLOBAL: Estudiante[] = [
  { id: "e1", cedula: "1-2345-6789", nombre: "Yeiden Alvarado Ramírez", grado: "1°", seccion: "1-A", estado: "Activo" },
  { id: "e2", cedula: "1-2345-6790", nombre: "Mateo Brenes Quesada", grado: "1°", seccion: "1-A", estado: "Activo" },
  { id: "e3", cedula: "1-2345-6791", nombre: "Valentina Chinchilla Soto", grado: "1°", seccion: "1-B", estado: "Activo" },
  { id: "e4", cedula: "1-2345-6792", nombre: "Diego Espinoza Vargas", grado: "2°", seccion: "2-A", estado: "Activo" },
  { id: "e5", cedula: "1-2345-6793", nombre: "Isabella Fernández León", grado: "2°", seccion: "2-B", estado: "Inactivo" },
  { id: "e6", cedula: "1-2345-6794", nombre: "Sebastián Gómez Picado", grado: "3°", seccion: "3-A", estado: "Activo" },
  { id: "e7", cedula: "1-2345-6795", nombre: "Camila Herrera Ulate", grado: "3°", seccion: "3-A", estado: "Activo" },
  { id: "e8", cedula: "1-3456-7890", nombre: "Lucía Jiménez Rojas", grado: "4°", seccion: "4-B", estado: "Activo" },
  { id: "e9", cedula: "1-3456-7891", nombre: "Joaquín Mora Salas", grado: "4°", seccion: "4-A", estado: "Activo" },
  { id: "e10", cedula: "1-3456-7892", nombre: "Renata Núñez Cordero", grado: "5°", seccion: "5-A", estado: "Activo" },
  { id: "e11", cedula: "1-3456-7893", nombre: "Emiliano Pérez Vega", grado: "5°", seccion: "5-B", estado: "Inactivo" },
  { id: "e12", cedula: "1-3456-7894", nombre: "Antonella Quirós Madrigal", grado: "6°", seccion: "6-A", estado: "Activo" },
  { id: "e13", cedula: "1-4567-8901", nombre: "Thiago Ramírez Castro", grado: "Preescolar", seccion: "Preescolar", estado: "Activo" },
  { id: "e14", cedula: "1-4567-8902", nombre: "Maite Solano Brenes", grado: "Preescolar", seccion: "Preescolar", estado: "Activo" },
  { id: "e15", cedula: "1-4567-8903", nombre: "Liam Torres Vargas", grado: "1°", seccion: "1-B", estado: "Activo" },
  { id: "e16", cedula: "1-4567-8904", nombre: "Olivia Ulate Granados", grado: "2°", seccion: "2-A", estado: "Activo" },
  { id: "e17", cedula: "1-4567-8905", nombre: "Benjamín Vargas Sosa", grado: "6°", seccion: "6-B", estado: "Inactivo" },
  { id: "e18", cedula: "1-4567-8906", nombre: "Aitana Wong Chacón", grado: "3°", seccion: "3-A", estado: "Activo" },
];

const GRADOS = ["Preescolar", "1°", "2°", "3°", "4°", "5°", "6°"];
const SECCIONES_GLOBAL = ["Preescolar", "1-A", "1-B", "2-A", "2-B", "3-A", "4-A", "4-B", "5-A", "5-B", "6-A", "6-B"];

const STU_PAGE_SIZE = 8;

function EstudiantesView() {
  const [query, setQuery] = useState("");
  const [grado, setGrado] = useState("todos");
  const [seccion, setSeccion] = useState("todas");
  const [estado, setEstado] = useState("todos");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ESTUDIANTES_GLOBAL.filter((e) => {
      if (grado !== "todos" && e.grado !== grado) return false;
      if (seccion !== "todas" && e.seccion !== seccion) return false;
      if (estado !== "todos" && e.estado.toLowerCase() !== estado) return false;
      if (q && !e.nombre.toLowerCase().includes(q) && !e.cedula.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, grado, seccion, estado]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / STU_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * STU_PAGE_SIZE;
  const visible = filtered.slice(start, start + STU_PAGE_SIZE);

  const resetPage = () => setPage(1);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetPage();
            }}
            placeholder="Buscar por nombre o cédula…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <UploadCloud className="h-4 w-4" />
            Importar Excel
          </button>
          <button className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">
            <Plus className="h-4 w-4" />
            Nuevo Estudiante
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Filtrar
        </span>
        <FilterSelect
          value={grado}
          onChange={(v) => {
            setGrado(v);
            resetPage();
          }}
          options={[{ value: "todos", label: "Todos los grados" }, ...GRADOS.map((g) => ({ value: g, label: g }))]}
        />
        <FilterSelect
          value={seccion}
          onChange={(v) => {
            setSeccion(v);
            resetPage();
          }}
          options={[
            { value: "todas", label: "Todas las secciones" },
            ...SECCIONES_GLOBAL.map((s) => ({ value: s, label: s })),
          ]}
        />
        <FilterSelect
          value={estado}
          onChange={(v) => {
            setEstado(v);
            resetPage();
          }}
          options={[
            { value: "todos", label: "Cualquier estado" },
            { value: "activo", label: "Solo activos" },
            { value: "inactivo", label: "Solo inactivos" },
          ]}
        />
        {(grado !== "todos" || seccion !== "todas" || estado !== "todos" || query) && (
          <button
            onClick={() => {
              setGrado("todos");
              setSeccion("todas");
              setEstado("todos");
              setQuery("");
              resetPage();
            }}
            className="ml-auto text-xs font-semibold text-blue-700 hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-8 py-4">Cédula</th>
                <th className="px-4 py-4">Nombre completo</th>
                <th className="px-4 py-4">Grado</th>
                <th className="px-4 py-4">Sección</th>
                <th className="px-4 py-4">Estado</th>
                <th className="px-8 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((e) => (
                <tr key={e.id} className="transition hover:bg-slate-50/60">
                  <td className="px-8 py-4 font-mono text-xs text-slate-600">{e.cedula}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                        {e.nombre
                          .split(" ")
                          .slice(0, 2)
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <span className="font-medium text-slate-800">{e.nombre}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{e.grado}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {e.seccion}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        e.estado === "Activo"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          e.estado === "Activo" ? "bg-emerald-500" : "bg-slate-400"
                        }`}
                      />
                      {e.estado}
                    </span>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        title="Editar datos"
                        className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        title="Cambiar estado"
                        className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Power className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center text-sm text-slate-500">
                    No se encontraron estudiantes con esos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/40 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Mostrando{" "}
            <span className="font-semibold text-slate-700">
              {filtered.length === 0 ? 0 : start + 1}–{start + visible.length}
            </span>{" "}
            de <span className="font-semibold text-slate-700">{filtered.length}</span> estudiantes
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Anterior
            </button>
            {Array.from({ length: totalPages }).map((_, i) => {
              const n = i + 1;
              const active = n === currentPage;
              return (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`min-w-[32px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-blue-700 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {n}
                </button>
              );
            })}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Siguiente
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
