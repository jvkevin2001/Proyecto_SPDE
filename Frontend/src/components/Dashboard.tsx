import { KioskoTI } from "./KioskoTI";
import { DocenteApp } from "./DocenteApp";
import { AdminApp } from "./AdminApp";
import type { Role } from "@/lib/auth-store";

export function Dashboard({ role }: { role: Role }) {
  if (role === "ti") return <KioskoTI />;
  if (role === "docente") return <DocenteApp />;
  return <AdminApp />;
}
