-- =====================================================================
-- Pasteko Mantenimiento · Rol de Dirección (solo lectura)
-- Ve gastos, pagos pendientes, mantenimientos. No puede crear, editar ni borrar.
-- Se puede ejecutar más de una vez.
-- =====================================================================

alter table public.perfiles drop constraint if exists perfiles_rol_check;
alter table public.perfiles add constraint perfiles_rol_check
  check (rol in ('tecnico', 'admin', 'supervisor', 'consulta', 'direccion'));

create or replace function public.es_direccion()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and rol = 'direccion' and activo);
$$;

-- Solo políticas de lectura (for select). v_gastos respeta estas reglas (security_invoker).
do $$
declare t text;
begin
  foreach t in array array['gastos', 'caja_chica', 'hojas_servicio', 'perfiles', 'proveedores',
                           'ajustes', 'activos', 'equipos'] loop
    execute format('drop policy if exists "direccion lee" on public.%I', t);
    execute format('create policy "direccion lee" on public.%I for select using (public.es_direccion())', t);
  end loop;
end $$;

-- Dirección no ve Aperturas (quita el permiso si una versión anterior de este script lo creó).
drop policy if exists "direccion lee" on public.aperturas;
drop policy if exists "direccion lee" on public.apertura_items;
