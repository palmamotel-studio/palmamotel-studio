-- PALMA MOTEL — L'APPLI
-- À coller une seule fois dans Supabase > SQL Editor > New query > Run.
-- (Réutilise la fonction est_membre() déjà installée pour le studio de mock-ups.)

-- 0. Accès de l'équipe (studio + mode décor de l'appli)
insert into public.membres (email) values ('palma.motel.corp@gmail.com') on conflict do nothing;

-- 1. Le décor de l'appli (lisible par tout le monde, modifiable par l'équipe)
create table if not exists public.app_config (
  id text primary key,
  data jsonb not null,
  maj_le timestamptz not null default now()
);
alter table public.app_config enable row level security;
drop policy if exists "decor lisible" on public.app_config;
create policy "decor lisible" on public.app_config for select using (true);
drop policy if exists "decor equipe" on public.app_config;
create policy "decor equipe" on public.app_config for all to authenticated using (public.est_membre()) with check (public.est_membre());

-- 2. Liste d'attente (clés de chambre) et newsletter « Late Check-out »
create table if not exists public.liste_attente (
  id bigint generated always as identity primary key,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) < 200),
  prenom text check (length(prenom) < 80),
  -- cle = check-in au club, carte = newsletter, magazine = version papier, soiree:<id> = invitation
  source text not null default 'cle' check (length(source) < 60),
  cree_le timestamptz not null default now()
);
create unique index if not exists liste_attente_email_source on public.liste_attente (email, source);
alter table public.liste_attente enable row level security;
drop policy if exists "inscription libre" on public.liste_attente;
create policy "inscription libre" on public.liste_attente for insert to anon, authenticated with check (true);
drop policy if exists "liste equipe" on public.liste_attente;
create policy "liste equipe" on public.liste_attente for select to authenticated using (public.est_membre());

-- 3. Stockage des images, polices et musiques importées dans le mode décor
insert into storage.buckets (id, name, public) values ('app', 'app', true) on conflict (id) do update set public = true;
drop policy if exists "app lecture" on storage.objects;
create policy "app lecture" on storage.objects for select using (bucket_id = 'app');
drop policy if exists "app envoi equipe" on storage.objects;
create policy "app envoi equipe" on storage.objects for insert to authenticated with check (bucket_id = 'app' and public.est_membre());
drop policy if exists "app maj equipe" on storage.objects;
create policy "app maj equipe" on storage.objects for update to authenticated using (bucket_id = 'app' and public.est_membre());
drop policy if exists "app suppression equipe" on storage.objects;
create policy "app suppression equipe" on storage.objects for delete to authenticated using (bucket_id = 'app' and public.est_membre());
