import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-store";
import { Login } from "@/components/Login";
import { Dashboard } from "@/components/Dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Escuela Iztarú — Sistema de Asistencia" },
      {
        name: "description",
        content:
          "Sistema integrado de asistencia escolar para la Escuela Iztarú.",
      },
      { property: "og:title", content: "Escuela Iztarú — Sistema de Asistencia" },
      {
        property: "og:description",
        content:
          "Sistema integrado de asistencia escolar para la Escuela Iztarú.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { role } = useAuth();
  return role ? <Dashboard role={role} /> : <Login />;
}
