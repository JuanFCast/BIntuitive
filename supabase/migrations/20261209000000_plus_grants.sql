-- Cuentas con BIntuitive Plus sin pagar.
--
-- Existe para quien revisa la app en las tiendas: Google y Apple no compran
-- suscripciones ni usan la prueba gratis para revisar, y si no pueden abrir lo
-- que es de Plus pueden rechazar la app. Una fila aquí abre Plus en esa cuenta,
-- en cualquier aparato donde entre.
--
-- Solo se añaden filas a mano, desde el SQL Editor del proyecto: la aplicación
-- puede leer la suya y nada más. Ni crear, ni cambiar, ni borrar.
--
--   insert into public.plus_grants (user_id, reason)
--   select id, 'Revisión de Google Play' from auth.users
--   where email = 'aumdevel+google@gmail.com';
--
-- La fila se va con la cuenta (`on delete cascade`).

create table if not exists public.plus_grants (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);

comment on table public.plus_grants is
  'Cuentas con BIntuitive Plus sin pagar, como la de quien revisa la app en las tiendas.';

revoke all on public.plus_grants from anon, authenticated;
grant select on public.plus_grants to authenticated;

alter table public.plus_grants enable row level security;

drop policy if exists "plus_grants: leer la propia" on public.plus_grants;
create policy "plus_grants: leer la propia"
  on public.plus_grants for select
  to authenticated
  using ((select auth.uid()) = user_id);
