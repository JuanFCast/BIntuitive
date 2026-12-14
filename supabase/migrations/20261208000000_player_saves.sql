-- El progreso de cada cuenta, para encontrarlo al entrar en otro aparato.
--
-- Una fila por cuenta con todo junto: progreso, perfil (nombre para jugar y
-- avatar) y favoritos. Quien sabe juntar dos copias es la aplicación
-- (`src/lib/cloudSave.ts`); la base solo la guarda y vigila dos cosas: que cada
-- cual toque solo la suya y que no crezca sin límite.
--
-- `revision` sube sola en cada cambio. La aplicación solo escribe si sigue siendo
-- la que leyó, así que dos aparatos a la vez no se pisan: el segundo vuelve a leer
-- y a juntar.
--
-- La fila se va con la cuenta (`on delete cascade`), así que "Borrar mi cuenta"
-- borra también el progreso guardado aquí.
--
-- No cambia nada de lo que ya hay. Se ejecuta una vez, en el SQL Editor del
-- proyecto (o con `supabase db push`). Hasta entonces la aplicación funciona igual
-- y el progreso se queda en cada aparato.

create table if not exists public.player_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Una partida llena ocupa unos 10 KB; 64 deja margen y corta un abuso.
  data jsonb not null check (
    jsonb_typeof(data) = 'object' and octet_length(data::text) <= 65536
  ),
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);

comment on table public.player_saves is
  'Una fila por cuenta de BIntuitive: progreso, perfil de juego y favoritos.';

-- Sin sesión no se ve nada. Con sesión se lee, se crea y se cambia la propia, pero
-- `revision` y `updated_at` solo los mueve la base. No se puede borrar suelta: se
-- va con la cuenta.
revoke all on public.player_saves from anon, authenticated;
grant select on public.player_saves to authenticated;
grant insert (user_id, data) on public.player_saves to authenticated;
grant update (data) on public.player_saves to authenticated;

alter table public.player_saves enable row level security;

drop policy if exists "player_saves: leer la propia" on public.player_saves;
create policy "player_saves: leer la propia"
  on public.player_saves for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "player_saves: crear la propia" on public.player_saves;
create policy "player_saves: crear la propia"
  on public.player_saves for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "player_saves: cambiar la propia" on public.player_saves;
create policy "player_saves: cambiar la propia"
  on public.player_saves for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create or replace function public.bump_save_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists player_saves_bump_revision on public.player_saves;
create trigger player_saves_bump_revision
  before update on public.player_saves
  for each row execute function public.bump_save_revision();
