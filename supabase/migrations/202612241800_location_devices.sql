begin;
alter table portfolio_metrics.visits add column if not exists city text not null default 'Unknown',
 add column if not exists device text not null default 'Unknown';

create table if not exists portfolio_metrics.excluded (visitor uuid primary key);
alter table portfolio_metrics.excluded enable row level security;
revoke all on portfolio_metrics.excluded from public,anon,authenticated;

create or replace function public.portfolio_visit_v2(browser_id uuid,region text,locality text,device_type text)
returns void language plpgsql security definer set search_path='' as $$
declare today date := (now() at time zone 'Asia/Colombo')::date;
begin
 if browser_id is null then return; end if;
 insert into portfolio_metrics.visits(day,visitor,country,city,device)
 values(today,browser_id,case when region ~ '^[A-Z]{2}$' then region else 'ZZ' end,
 coalesce(nullif(left(trim(locality),80),''),'Unknown'),
 case when device_type in ('Mobile','Tablet','Desktop') then device_type else 'Unknown' end)
 on conflict(day,visitor) do update set city=excluded.city,device=excluded.device,country=excluded.country;
end $$;
revoke all on function public.portfolio_visit_v2(uuid,text,text,text) from public;
grant execute on function public.portfolio_visit_v2(uuid,text,text,text) to anon,authenticated;

create or replace function public.portfolio_exclude_v1(browser_id uuid,ignore_browser boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.admin_users where user_id=auth.uid()) then raise exception 'Admin access required'; end if;
 if browser_id is null then return; end if;
 if ignore_browser then
  insert into portfolio_metrics.excluded values (browser_id) on conflict do nothing;
 else
  delete from portfolio_metrics.excluded where visitor=browser_id;
 end if;
end $$;
revoke all on function public.portfolio_exclude_v1(uuid,boolean) from public,anon;
grant execute on function public.portfolio_exclude_v1(uuid,boolean) to authenticated;

create or replace view portfolio_metrics.audience as
select v.* from portfolio_metrics.visits v where not exists
(select 1 from portfolio_metrics.excluded e where e.visitor=v.visitor);
revoke all on portfolio_metrics.audience from public,anon,authenticated;
create or replace function public.portfolio_report_v1()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Colombo')::date;
begin
  if not exists(select 1 from public.admin_users where user_id=auth.uid()) then
    raise exception 'Admin access required';
  end if;
  return jsonb_build_object(
    'today',today,
    'daily',(select jsonb_object_agg(d,n) from (select day d,count(*) n from portfolio_metrics.audience where day>=today-29 group by 1) q),
    'monthly',(select jsonb_object_agg(m,n) from (select to_char(day,'YYYY-MM') m,count(distinct visitor) n from portfolio_metrics.audience where day>=date_trunc('month',today::timestamp)-interval '11 months' group by 1) q),
    'countries',(select jsonb_object_agg(country,n) from (select country,count(*) n from (select distinct on(visitor) country,visitor from portfolio_metrics.audience where day>=date_trunc('month',today::timestamp)::date order by visitor,day desc) latest group by 1) by_country),
    'locations',(select coalesce(jsonb_agg(to_jsonb(g) order by g.visitors desc,g.country,g.city,g.device),'[]'::jsonb)
      from (select country,city,device,count(*) visitors from
      (select distinct on(visitor) country,city,device,visitor from portfolio_metrics.audience
       where day>=date_trunc('month',today::timestamp)::date order by visitor,day desc) latest
       group by country,city,device) g),
    'downloads',(select coalesce(sum(total),0) from portfolio_metrics.counts where metric='cv'),
    'projects',(select jsonb_object_agg(project_id,n) from (select project_id,sum(total) n from portfolio_metrics.counts where metric='project' group by 1) q)
  );
end $$;
revoke all on function public.portfolio_report_v1() from public,anon;
grant execute on function public.portfolio_report_v1() to authenticated;
notify pgrst, 'reload schema';
commit;
select has_function_privilege('anon','public.portfolio_exclude_v1(uuid,boolean)','execute') as public_exclusion,has_function_privilege('anon','public.portfolio_visit_v2(uuid,text,text,text)','execute') as visit_enabled;
