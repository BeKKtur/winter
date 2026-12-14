create table players(id uuid primary key,name text,face text,seen timestamptz default now(),fortune int);
create table rounds(id uuid primary key,owner uuid,game int,seed int,started timestamptz default now(),score int,won boolean);
create index on rounds(owner,started);
create table badges(owner uuid,badge int,primary key(owner,badge));
create table wishes(id uuid primary key,owner uuid,body text,style int,posted timestamptz default now());
create table hearts(owner uuid,wish uuid references wishes on delete cascade,primary key(owner,wish));
create table ornaments(owner uuid primary key,body text,style int,x int,y int);
create table votes(owner uuid,q int,target uuid,primary key(owner,q));
create table rooms(code text primary key,host uuid,budget text,exchange date,done boolean default false);
create table guests(code text references rooms,owner uuid,recipient uuid,primary key(code,owner),unique(code,recipient),check(owner<>recipient));
create table letters(owner uuid primary key,body text);
create table flakes(owner uuid,n int,primary key(owner,n));
create table limits(owner uuid primary key,minute bigint,hits int);
do $$ declare t text; begin
foreach t in array array['players','rounds','badges','wishes','hearts','ornaments','votes','rooms','guests','letters','flakes','limits'] loop
execute format('alter table %I enable row level security',t);
if exists(select from pg_roles where rolname='anon') then
execute format('revoke all on %I from anon,authenticated',t);
end if;
end loop;
if exists(select from pg_publication where pubname='supabase_realtime') then
grant select on wishes,hearts to authenticated;
create policy read_wishes on wishes for select to authenticated using(true);
create policy read_hearts on hearts for select to authenticated using(true);
alter publication supabase_realtime add table wishes,hearts;
end if;
end $$;
