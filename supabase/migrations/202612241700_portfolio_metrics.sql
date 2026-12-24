begin;
create schema if not exists portfolio_metrics;
revoke all on schema portfolio_metrics from public, anon, authenticated;

create table if not exists portfolio_metrics.visits (
  day date not null, visitor uuid not null, country text not null,
  primary key(day, visitor)
);
create table if not exists portfolio_metrics.counts (
  day date not null, metric text not null, project_id bigint not null,
  total bigint not null default 1, primary key(day, metric, project_id)
);
alter table portfolio_metrics.visits enable row level security;
alter table portfolio_metrics.counts enable row level security;
revoke all on all tables in schema portfolio_metrics from public, anon, authenticated;

create or replace function public.portfolio_record_v1(kind text, browser_id uuid, region text, project_key bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Colombo')::date;
begin
  if kind = 'visit' and browser_id is not null then
    insert into portfolio_metrics.visits values(today,browser_id,case when region ~ '^[A-Z]{2}$' then region else 'ZZ' end)
    on conflict do nothing;
  elsif kind = 'cv' and exists(select 1 from public.portfolio_settings where id=1 and content #>> '{cv,visible}'='true') then
    insert into portfolio_metrics.counts as c values(today,'cv',0,1)
    on conflict(day,metric,project_id) do update set total=c.total+1;
  elsif kind = 'project' and exists(
    select 1 from public.portfolio_settings s, lateral jsonb_array_elements(s.content::jsonb->'projects') p
    where s.id=1 and p->>'id'=project_key::text and coalesce(p->>'hidden','false') <> 'true'
  ) then
    insert into portfolio_metrics.counts as c values(today,'project',project_key,1)
    on conflict(day,metric,project_id) do update set total=c.total+1;
  end if;
end $$;
revoke all on function public.portfolio_record_v1(text,uuid,text,bigint) from public;
grant execute on function public.portfolio_record_v1(text,uuid,text,bigint) to anon, authenticated;

create or replace function public.portfolio_report_v1()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Colombo')::date;
begin
  if not exists(select 1 from public.admin_users where user_id=auth.uid()) then
    raise exception 'Admin access required';
  end if;
  return jsonb_build_object(
    'today',today,
    'daily',(select jsonb_object_agg(d,n) from (select day d,count(*) n from portfolio_metrics.visits where day>=today-29 group by 1) q),
    'monthly',(select jsonb_object_agg(m,n) from (select to_char(day,'YYYY-MM') m,count(distinct visitor) n from portfolio_metrics.visits where day>=date_trunc('month',today::timestamp)-interval '11 months' group by 1) q),
    'countries',(select jsonb_object_agg(country,n) from (select country,count(*) n from (select distinct on(visitor) country,visitor from portfolio_metrics.visits where day>=date_trunc('month',today::timestamp)::date order by visitor,day desc) latest group by 1) by_country),
    'downloads',(select coalesce(sum(total),0) from portfolio_metrics.counts where metric='cv'),
    'projects',(select jsonb_object_agg(project_id,n) from (select project_id,sum(total) n from portfolio_metrics.counts where metric='project' group by 1) q)
  );
end $$;
revoke all on function public.portfolio_report_v1() from public,anon;
grant execute on function public.portfolio_report_v1() to authenticated;
notify pgrst, 'reload schema';
commit;
select has_function_privilege('anon','public.portfolio_report_v1()','execute') as public_report, has_function_privilege('authenticated','public.portfolio_report_v1()','execute') as admin_rpc, (select count(*) from public.portfolio_settings where id=1) as cms_rows;
