import { QRCodeSVG } from "qrcode.react";
import { BadgeCheck, Mail, Phone, UserRound } from "lucide-react";
import type { Profesor } from "@/lib/profesores-api";

export function ProfesorQRCard({ profesor, compact = false }: { profesor: Profesor; compact?: boolean }) {
  return (
    <div className={`overflow-hidden rounded-3xl bg-white ${compact ? "border border-slate-100" : "shadow-sm ring-1 ring-slate-100"}`}>
      <div className="bg-gradient-to-br from-slate-900 to-blue-900 px-6 py-6 text-white">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <UserRound className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-blue-200">Personal docente</p>
            <h2 className="truncate text-xl font-bold">{profesor.nombre}</h2>
            <p className="text-sm text-slate-300">{profesor.especialidad}</p>
          </div>
        </div>
      </div>

      <div className={`grid gap-6 p-6 ${compact ? "md:grid-cols-[1fr_auto] md:items-center" : ""}`}>
        <div className="space-y-3 text-sm">
          <p className="font-mono text-xs text-slate-500">Cédula {profesor.cedula}</p>
          <p className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 text-slate-400" />{profesor.correo}</p>
          <p className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4 text-slate-400" />{profesor.telefono}</p>
          <p className="flex items-center gap-2 text-emerald-700"><BadgeCheck className="h-4 w-4" />Perfil institucional verificado</p>
        </div>
        <div className="mx-auto rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <QRCodeSVG value={profesor.qr_value} size={compact ? 164 : 190} level="H" marginSize={1} />
          <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">Identificación SPDE</p>
        </div>
      </div>
    </div>
  );
}
