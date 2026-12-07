import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Perfil } from "@/lib/types";

/** Usuario y perfil actuales, o null si no hay sesión. */
export async function sesion(): Promise<{ userId: string; perfil: Perfil | null } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("perfiles").select("*").eq("id", user.id).maybeSingle<Perfil>();
  return { userId: user.id, perfil: data };
}

/** Exige sesión de administrador; si no, redirige. */
export async function requireAdmin() {
  const s = await sesion();
  if (!s) redirect("/login?next=/admin");
  if (!s.perfil || s.perfil.rol !== "admin" || !s.perfil.activo) redirect(inicioDe(s.perfil?.rol));
  return { userId: s.userId, perfil: s.perfil };
}

/** Página de inicio de cada rol. */
export const inicioDe = (rol?: string | null) =>
  rol === "admin" ? "/admin" : rol === "supervisor" ? "/censo" : rol === "consulta" ? "/aperturas" : rol === "direccion" ? "/direccion" : "/servicio";

/** Aperturas: el administrador edita; el rol de consulta solo ve. */
export async function requireAperturas() {
  const s = await sesion();
  if (!s) redirect("/login?next=/aperturas");
  if (!s.perfil || !s.perfil.activo || !["admin", "consulta"].includes(s.perfil.rol)) redirect(inicioDe(s.perfil?.rol));
  return { userId: s.userId, perfil: s.perfil, puedeEditar: s.perfil.rol === "admin" };
}

/** Tablero de dirección (solo lectura). El administrador puede verlo igual que ellos. */
export async function requireDireccion() {
  const s = await sesion();
  if (!s) redirect("/login?next=/direccion");
  if (!s.perfil || !s.perfil.activo || !["direccion", "admin"].includes(s.perfil.rol)) redirect(inicioDe(s.perfil?.rol));
  return { userId: s.userId, perfil: s.perfil };
}

/** Exige sesión de supervisor (o administrador, que puede ver todo el censo). */
export async function requireSupervisor() {
  const s = await sesion();
  if (!s) redirect("/login?next=/censo");
  if (!s.perfil || !s.perfil.activo || !["supervisor", "admin"].includes(s.perfil.rol)) redirect(inicioDe(s.perfil?.rol));
  return { userId: s.userId, perfil: s.perfil };
}

/** Exige sesión de técnico o administrador (los supervisores van al censo). */
export async function requireTecnico() {
  const s = await sesion();
  if (!s?.perfil || !s.perfil.activo) redirect("/login");
  if (["supervisor", "consulta", "direccion"].includes(s.perfil.rol)) redirect(inicioDe(s.perfil.rol));
  return { userId: s.userId, perfil: s.perfil };
}
