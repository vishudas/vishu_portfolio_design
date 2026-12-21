-- Fresh Supabase project only. Existing live project already has these tables.
begin;
create table public.letters(id uuid primary key default gen_random_uuid(), seq bigint generated always as identity unique, created_at timestamptz default now(), visitor_name text, message text not null, notified boolean default false);
create table public.drawings(id uuid primary key default gen_random_uuid(), seq bigint generated always as identity unique, created_at timestamptz default now(), layers jsonb, notified boolean default false);
create table public.stickers(id uuid primary key default gen_random_uuid(), seq bigint generated always as identity unique, created_at timestamptz default now(), position jsonb, image text, asset_path text, notified boolean default false);
create table public.portfolio_game_runs(id uuid primary key, name text, distance int, elapsed int, created_at timestamptz default now(), notified boolean default false);
create table public.portfolio_distances(id text primary key,name text,distance int,created_at timestamptz default now());
alter table public.letters enable row level security;
grant all on public.letters to service_role;
alter table public.drawings enable row level security;
grant all on public.drawings to service_role;
alter table public.stickers enable row level security;
grant all on public.stickers to service_role;
alter table public.portfolio_game_runs enable row level security;
grant all on public.portfolio_game_runs to service_role;
alter table public.portfolio_distances enable row level security;
grant all on public.portfolio_distances to service_role;
grant usage on sequence public.letters_seq_seq, public.drawings_seq_seq, public.stickers_seq_seq to service_role;
CREATE OR REPLACE FUNCTION public.portfolio_record_distance(p_id uuid, p_key text, p_name text, p_distance integer, p_elapsed integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 insert into public.portfolio_game_runs(id,name,distance,elapsed) values(p_id,p_name,p_distance,p_elapsed) on conflict do nothing;
 if not found then return false; end if;
 insert into public.portfolio_distances(id,name,distance) values(p_key,p_name,p_distance) on conflict(id) do update set distance=excluded.distance,created_at=now() where excluded.distance>portfolio_distances.distance;
 return true;
end; $function$
;
revoke execute on function public.portfolio_record_distance(uuid,text,text,int,int) from public,anon,authenticated;
grant execute on function public.portfolio_record_distance(uuid,text,text,int,int) to service_role;
commit;
