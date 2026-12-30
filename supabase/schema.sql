-- manto — esquema inicial do banco (Supabase / Postgres)
-- Como usar: Supabase > SQL Editor > New query > colar tudo > Run.

-- 1) Camisas de cada pessoa. Cada usuário só enxerga as próprias.
create table if not exists public.jerseys (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade default auth.uid(),
  status        text not null default 'possui' check (status in ('possui', 'interesse')),
  club          text not null default '',
  season        text not null default '',
  country       text not null default '',
  tipo          text not null default 'titular',
  autenticidade text,
  fornecedora   text not null default '',
  photo_front   text,                    -- caminho no Storage (bucket "fotos")
  photo_back    text,
  valor_pago    numeric(12,2),
  conservacao   smallint check (conservacao between 1 and 5),
  gosto         smallint check (gosto between 1 and 5),
  dados         jsonb not null default '{}'::jsonb,  -- cores, etiquetas, personalização, autografada etc.
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists jerseys_user_idx on public.jerseys (user_id, status);
create index if not exists jerseys_club_season_idx on public.jerseys (lower(club), season);

-- 2) Fatos de clube + temporada (desempenho, artilheiros, curiosidade).
--    Pesquisados uma vez e reaproveitados por qualquer camisa igual: custo ~zero nas repetidas.
create table if not exists public.club_season_facts (
  club_key      text not null,           -- clube em minúsculas, sem acento
  season        text not null,
  country       text,
  competicoes   jsonb not null default '[]'::jsonb,
  artilheiros   jsonb not null default '[]'::jsonb,
  curiosidade   text,
  fontes        jsonb not null default '[]'::jsonb,
  atualizado_em timestamptz not null default now(),
  primary key (club_key, season)
);

-- 3) Segurança (RLS): ligada em tudo.
alter table public.jerseys enable row level security;
alter table public.club_season_facts enable row level security;

drop policy if exists "dono le suas camisas" on public.jerseys;
create policy "dono le suas camisas" on public.jerseys
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "dono cria suas camisas" on public.jerseys;
create policy "dono cria suas camisas" on public.jerseys
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "dono edita suas camisas" on public.jerseys;
create policy "dono edita suas camisas" on public.jerseys
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "dono apaga suas camisas" on public.jerseys;
create policy "dono apaga suas camisas" on public.jerseys
  for delete to authenticated using (user_id = auth.uid());

-- Fatos são leitura para quem está logado; só o servidor (chave de serviço) escreve.
drop policy if exists "logado le fatos" on public.club_season_facts;
create policy "logado le fatos" on public.club_season_facts
  for select to authenticated using (true);

-- 4) updated_at automático
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists jerseys_updated_at on public.jerseys;
create trigger jerseys_updated_at before update on public.jerseys
  for each row execute function public.set_updated_at();

-- 5) Fotos: bucket privado; cada usuário só acessa a própria pasta (fotos/<user_id>/...).
insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', false)
on conflict (id) do nothing;

drop policy if exists "dono acessa suas fotos" on storage.objects;
create policy "dono acessa suas fotos" on storage.objects
  for all to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
