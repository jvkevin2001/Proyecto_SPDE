export type TipoCedula = "nacional" | "dimex" | "pasaporte";

export function formatCedula(value: string, tipo: TipoCedula = "nacional") {
  if (tipo === "pasaporte") {
    return value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 20);
  }
  const maxLength = tipo === "nacional" ? 9 : 12;
  const digits = value.replace(/\D/g, "").slice(0, maxLength);
  if (tipo === "dimex") return digits;
  if (digits.length <= 1) return digits;
  if (digits.length <= 5) return `${digits[0]}-${digits.slice(1)}`;
  return `${digits[0]}-${digits.slice(1, 5)}-${digits.slice(5)}`;
}

export function formatLoginCedula(value: string) {
  const compact = value.replace(/[\s-]/g, "");
  if (/^\d{0,9}$/.test(compact)) return formatCedula(compact, "nacional");
  return value.replace(/\s/g, "").toUpperCase().slice(0, 20);
}

export function formatTelefono(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("506") && digits.length > 8) digits = digits.slice(3);
  digits = digits.slice(0, 8);
  return digits.length <= 4 ? digits : `${digits.slice(0, 4)}-${digits.slice(4)}`;
}
