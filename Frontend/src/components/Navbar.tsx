import { GraduationCap, LogOut } from "lucide-react";
import { authStore, type Role } from "@/lib/auth-store";

const roleLabel: Record<Role, string> = {
  docente: "Docente",
  directora: "Directora",
  ti: "TI",
};

export function Navbar({ role }: { role: Role }) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight text-foreground">
              Escuela Iztarú
            </span>
            <span className="text-xs leading-tight text-muted-foreground">
              Sistema de Asistencia
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground sm:inline-block">
            {roleLabel[role]}
          </span>
          <button
            onClick={() => void authStore.logout()}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </button>
        </div>
      </div>
    </header>
  );
}
