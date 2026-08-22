import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Copy, KeyRound, Loader2, Pencil, Plus, Power, QrCode, Search, Settings, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { profesoresApi, type CuentaDocente, type Profesor, type ProfesorPayload } from "@/lib/profesores-api";
import { formatCedula, formatTelefono, type TipoCedula } from "@/lib/contact-format";
import { ProfesorQRCard } from "./ProfesorQRCard";

const EMPTY_FORM: ProfesorPayload = {
  tipo_cedula: "nacional",
  cedula: "",
  nombre: "",
  especialidad: "",
  correo: "",
  telefono: "",
  estado: "Activo",
};

export function ProfesoresView() {
  const [profesores, setProfesores] = useState<Profesor[]>([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Profesor | null>(null);
  const [form, setForm] = useState<ProfesorPayload>(EMPTY_FORM);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Profesor | null>(null);
  const [qrProfesor, setQrProfesor] = useState<Profesor | null>(null);
  const [configProfesor, setConfigProfesor] = useState<Profesor | null>(null);
  const [account, setAccount] = useState<CuentaDocente | null>(null);
  const [accountLoading, setAccountLoading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await profesoresApi.list(debouncedQuery, page);
      setProfesores(data.items);
      setTotal(data.total);
      setTotalPages(data.total_pages);
      if (page > data.total_pages) setPage(data.total_pages);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudieron cargar los profesores");
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, page]);

  useEffect(() => void load(), [load]);
  useEffect(() => setPage(1), [debouncedQuery]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (profesor: Profesor) => {
    setEditing(profesor);
    setForm({
      tipo_cedula: profesor.tipo_cedula,
      cedula: profesor.cedula,
      nombre: profesor.nombre,
      especialidad: profesor.especialidad,
      correo: profesor.correo,
      telefono: profesor.telefono,
      estado: profesor.estado,
    });
    setDialogOpen(true);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) await profesoresApi.update(editing.id, form);
      else await profesoresApi.create(form);
      toast.success(editing ? "Profesor actualizado" : "Profesor registrado");
      setDialogOpen(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el profesor");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (profesor: Profesor) => {
    try {
      await profesoresApi.toggleStatus(profesor.id);
      toast.success(`Profesor ${profesor.estado === "Activo" ? "inactivado" : "activado"}`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo cambiar el estado");
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await profesoresApi.remove(deleting.id);
      toast.success("Profesor eliminado definitivamente");
      setDeleting(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo eliminar el profesor");
    } finally {
      setSaving(false);
    }
  };

  const start = total === 0 ? 0 : (page - 1) * 8 + 1;

  const openAccount = async (profesor: Profesor) => {
    setConfigProfesor(profesor);
    setAccount(null);
    setAccountLoading(true);
    try { setAccount(await profesoresApi.account(profesor.id)); }
    catch (error) { toast.error(error instanceof Error ? error.message : "No se pudo consultar la cuenta"); }
    finally { setAccountLoading(false); }
  };

  const accountAction = async (action: "create" | "reset" | "toggle") => {
    if (!configProfesor) return;
    setAccountLoading(true);
    try {
      const result = action === "create" ? await profesoresApi.createAccount(configProfesor.id) : action === "reset" ? await profesoresApi.resetPassword(configProfesor.id) : await profesoresApi.toggleAccount(configProfesor.id);
      setAccount(result);
      toast.success(action === "create" ? "Cuenta creada" : action === "reset" ? "Contraseña temporal restablecida" : result.activa ? "Cuenta activada" : "Cuenta bloqueada");
    } catch (error) { toast.error(error instanceof Error ? error.message : "No se pudo configurar la cuenta"); }
    finally { setAccountLoading(false); }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nombre, cédula, correo o especialidad…" className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-800 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800">
          <Plus className="h-4 w-4" /> Nuevo Profesor
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-8 py-4">Cédula</th><th className="px-4 py-4">Nombre</th><th className="px-4 py-4">Contacto</th><th className="px-4 py-4">Especialidad</th><th className="px-4 py-4">Estado</th><th className="px-8 py-4 text-right">Acciones</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? <tr><td colSpan={6} className="px-8 py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-700" /><p className="mt-2 text-slate-500">Cargando profesores…</p></td></tr> : profesores.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-8 py-4 font-mono text-xs text-slate-600">{p.cedula}</td>
                  <td className="px-4 py-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">{p.nombre.split(" ").slice(0, 2).map((n) => n[0]).join("")}</div><span className="font-medium text-slate-800">{p.nombre}</span></div></td>
                  <td className="px-4 py-4"><p className="text-slate-700">{p.correo}</p><p className="text-xs text-slate-500">{p.telefono}</p></td>
                  <td className="px-4 py-4 text-slate-600">{p.especialidad}</td>
                  <td className="px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${p.estado === "Activo" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{p.estado}</span></td>
                  <td className="px-8 py-4"><div className="flex justify-end gap-1">
                    <button onClick={() => void openAccount(p)} title="Configurar acceso" className="rounded-md p-2 text-slate-400 hover:bg-violet-50 hover:text-violet-700"><Settings className="h-4 w-4" /></button>
                    <button onClick={() => setQrProfesor(p)} title="Ver perfil y QR" className="rounded-md p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-700"><QrCode className="h-4 w-4" /></button>
                    <button onClick={() => openEdit(p)} title="Editar" className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => void toggleStatus(p)} title={p.estado === "Activo" ? "Inactivar" : "Activar"} className="rounded-md p-2 text-slate-400 hover:bg-amber-50 hover:text-amber-700"><Power className="h-4 w-4" /></button>
                    <button onClick={() => setDeleting(p)} title="Eliminar" className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700"><Trash2 className="h-4 w-4" /></button>
                  </div></td>
                </tr>
              ))}
              {!loading && profesores.length === 0 && <tr><td colSpan={6} className="px-8 py-16 text-center text-slate-500">No se encontraron profesores.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-6 py-4">
          <p className="text-xs text-slate-500">Mostrando <strong>{start}–{start + profesores.length - (profesores.length ? 1 : 0)}</strong> de <strong>{total}</strong> profesores</p>
          <div className="flex items-center gap-2"><button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="rounded-md border p-2 disabled:opacity-40" aria-label="Página anterior"><ChevronLeft className="h-4 w-4" /></button><span className="text-xs text-slate-600">Página {page} de {totalPages}</span><button onClick={() => setPage((p) => p + 1)} disabled={page === totalPages} className="rounded-md border p-2 disabled:opacity-40" aria-label="Página siguiente"><ChevronRight className="h-4 w-4" /></button></div>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent className="sm:max-w-xl"><DialogHeader><DialogTitle>{editing ? "Editar profesor" : "Registrar profesor"}</DialogTitle><DialogDescription>Complete los datos del personal docente.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium text-slate-700">Tipo de identificación<select value={form.tipo_cedula} onChange={(e) => { const tipo_cedula = e.target.value as TipoCedula; setForm({ ...form, tipo_cedula, cedula: "" }); }} className="w-full rounded-md border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"><option value="nacional">Cédula nacional</option><option value="dimex">DIMEX</option><option value="pasaporte">Pasaporte</option></select></label>
          <Field label={form.tipo_cedula === "nacional" ? "Cédula" : form.tipo_cedula === "dimex" ? "Número DIMEX" : "Pasaporte"} value={form.cedula} onChange={(cedula) => setForm({ ...form, cedula: formatCedula(cedula, form.tipo_cedula) })} placeholder={form.tipo_cedula === "nacional" ? "1-1111-1111" : form.tipo_cedula === "dimex" ? "11 o 12 dígitos" : "A1234567"} inputMode={form.tipo_cedula === "pasaporte" ? "text" : "numeric"} />
          <Field label="Nombre completo" value={form.nombre} onChange={(nombre) => setForm({ ...form, nombre })} />
          <Field label="Especialidad" value={form.especialidad} onChange={(especialidad) => setForm({ ...form, especialidad })} />
          <Field label="Correo" type="email" value={form.correo} onChange={(correo) => setForm({ ...form, correo: correo.trim().toLowerCase() })} placeholder="nombre@dominio.com" />
          <Field label="Teléfono" value={form.telefono} onChange={(telefono) => setForm({ ...form, telefono: formatTelefono(telefono) })} placeholder="8888-9999" inputMode="tel" />
          <label className="space-y-1.5 text-sm font-medium text-slate-700">Estado<select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value as ProfesorPayload["estado"] })} className="w-full rounded-md border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"><option>Activo</option><option>Inactivo</option></select></label>
          <DialogFooter className="sm:col-span-2"><button type="button" onClick={() => setDialogOpen(false)} className="rounded-md border px-4 py-2 text-sm font-semibold">Cancelar</button><button disabled={saving} className="flex items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving && <Loader2 className="h-4 w-4 animate-spin" />} Guardar</button></DialogFooter>
        </form>
      </DialogContent></Dialog>

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}><DialogContent><DialogHeader><DialogTitle>Eliminar profesor</DialogTitle><DialogDescription>Se eliminará definitivamente a {deleting?.nombre}. Esta acción no se puede deshacer.</DialogDescription></DialogHeader><DialogFooter><button onClick={() => setDeleting(null)} className="rounded-md border px-4 py-2 text-sm font-semibold">Cancelar</button><button onClick={() => void remove()} disabled={saving} className="rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Eliminar</button></DialogFooter></DialogContent></Dialog>

      <Dialog open={Boolean(qrProfesor)} onOpenChange={(open) => !open && setQrProfesor(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>Perfil y QR institucional</DialogTitle><DialogDescription>Este código identifica al docente sin almacenar sus datos personales en el QR.</DialogDescription></DialogHeader>
          {qrProfesor && <ProfesorQRCard profesor={qrProfesor} compact />}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(configProfesor)} onOpenChange={(open) => !open && setConfigProfesor(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Configuración de acceso</DialogTitle><DialogDescription>{configProfesor?.nombre} · {configProfesor?.cedula}</DialogDescription></DialogHeader>
          {accountLoading && !account ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-blue-700" /></div> : account && (
            <div className="space-y-5">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-3"><ShieldCheck className={`h-5 w-5 ${account.existe && account.activa ? "text-emerald-600" : "text-slate-400"}`} /><div><p className="text-sm font-semibold text-slate-800">{account.existe ? "Cuenta docente creada" : "Sin cuenta de acceso"}</p><p className="text-xs text-slate-500">{account.existe ? account.activa ? "Acceso habilitado" : "Acceso bloqueado" : "Puede crearla con una contraseña temporal"}</p></div></div>
              </div>
              {account.password_temporal && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-amber-800">Contraseña temporal — se muestra una sola vez</p><div className="mt-2 flex items-center gap-2"><code className="flex-1 rounded-md bg-white px-3 py-2 text-sm font-bold text-slate-800">{account.password_temporal}</code><button onClick={() => { void navigator.clipboard.writeText(account.password_temporal ?? ""); toast.success("Contraseña copiada"); }} className="rounded-md bg-white p-2 text-slate-600"><Copy className="h-4 w-4" /></button></div><p className="mt-2 text-xs text-amber-700">El docente deberá cambiarla en su primer ingreso.</p></div>}
              {!account.existe ? <button disabled={accountLoading} onClick={() => void accountAction("create")} className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 py-3 text-sm font-semibold text-white disabled:opacity-60"><KeyRound className="h-4 w-4" />Crear cuenta docente</button> : <div className="grid gap-3 sm:grid-cols-2"><button disabled={accountLoading} onClick={() => void accountAction("reset")} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">Restablecer contraseña</button><button disabled={accountLoading} onClick={() => void accountAction("toggle")} className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${account.activa ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{account.activa ? "Bloquear acceso" : "Activar acceso"}</button></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder, inputMode }: { label: string; value: string; onChange: (value: string) => void; type?: string; placeholder?: string; inputMode?: "text" | "numeric" | "tel" }) {
  return <label className="space-y-1.5 text-sm font-medium text-slate-700">{label}<input required type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode} className="w-full rounded-md border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>;
}
