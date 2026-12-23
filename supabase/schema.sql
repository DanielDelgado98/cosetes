-- Copia en la nube de Gym Tracker. Pégalo en Supabase > SQL Editor > New query y pulsa Run.
-- Una fila por cuenta con todos sus perfiles en JSON. Cada usuario solo puede leer y escribir la suya.
create table if not exists public.backups (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.backups enable row level security;
drop policy if exists "leer la mía" on public.backups;
drop policy if exists "crear la mía" on public.backups;
drop policy if exists "cambiar la mía" on public.backups;
create policy "leer la mía" on public.backups for select to authenticated using (auth.uid() = user_id);
create policy "crear la mía" on public.backups for insert to authenticated with check (auth.uid() = user_id);
create policy "cambiar la mía" on public.backups for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.backups to authenticated;
revoke all on public.backups from anon;
-- la hora de la última copia la pone el servidor, no el móvil
create or replace function public.backups_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists backups_touch on public.backups;
create trigger backups_touch before insert or update on public.backups for each row execute function public.backups_touch();
