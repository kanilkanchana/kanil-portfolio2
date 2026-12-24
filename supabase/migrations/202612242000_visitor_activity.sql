begin;
create table if not exists portfolio_metrics.activity(
 month_start date not null,visitor uuid not null,metric text not null,project_id bigint not null,
 total bigint not null default 1,last_at timestamptz not null default now(),
 primary key(month_start,visitor,metric,project_id));
alter table portfolio_metrics.activity enable row level security;
revoke all on portfolio_metrics.activity from public,anon,authenticated;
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
  else return;
  end if;
  if kind in ('project','cv') and browser_id is not null and
    not exists(select 1 from portfolio_metrics.excluded e where e.visitor=browser_id) then
    insert into portfolio_metrics.activity as a(month_start,visitor,metric,project_id)
    values(date_trunc('month',today::timestamp)::date,browser_id,kind,case when kind='cv' then 0 else project_key end)
    on conflict(month_start,visitor,metric,project_id) do update set total=a.total+1,last_at=greatest(a.last_at,now());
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
    'daily',(select jsonb_object_agg(d,n) from (select day d,count(*) n from portfolio_metrics.audience where day>=today-29 group by 1) q),
    'monthly',(select jsonb_object_agg(m,n) from (select to_char(day,'YYYY-MM') m,count(distinct visitor) n from portfolio_metrics.audience where day>=date_trunc('month',today::timestamp)-interval '11 months' group by 1) q),
    'countries',(select jsonb_object_agg(country,n) from (select country,count(*) n from (select distinct on(visitor) country,visitor from portfolio_metrics.audience where day>=date_trunc('month',today::timestamp)::date order by visitor,day desc) latest group by 1) by_country),
    'locations',(select coalesce(jsonb_agg(to_jsonb(g) order by g.visitors desc,g.country,g.city,g.device),'[]'::jsonb)
      from (select country,city,device,count(*) visitors from
      (select distinct on(visitor) country,city,device,visitor from portfolio_metrics.audience
       where day>=date_trunc('month',today::timestamp)::date order by visitor,day desc) latest
       group by country,city,device) g),
    'browsers',(select coalesce(jsonb_agg(to_jsonb(b) order by b.last_day desc,b.visitor),'[]'::jsonb) from
      (select distinct on(v.visitor) v.visitor,v.day last_day,v.country,v.city,v.device,
        count(*) over(partition by v.visitor) active_days,k.nickname,coalesce(k.counted,true) counted
       from portfolio_metrics.visits v left join portfolio_metrics.known k on k.visitor=v.visitor
       where v.day>=date_trunc('month',today::timestamp)::date
       and not exists(select 1 from portfolio_metrics.excluded e where e.visitor=v.visitor)
       order by v.visitor,v.day desc) b),
    'activity',(select coalesce(jsonb_agg(to_jsonb(a) order by a.last_at desc),'[]'::jsonb)
       from portfolio_metrics.activity a where month_start=date_trunc('month',today::timestamp)::date
       and not exists(select 1 from portfolio_metrics.excluded e where e.visitor=a.visitor)),
    'downloads',(select coalesce(sum(total),0) from portfolio_metrics.counts where metric='cv'),
    'projects',(select jsonb_object_agg(project_id,n) from (select project_id,sum(total) n from portfolio_metrics.counts where metric='project' group by 1) q)
  );
end $$;
revoke all on function public.portfolio_report_v1() from public,anon;
grant execute on function public.portfolio_report_v1() to authenticated;
notify pgrst, 'reload schema';
commit;
select has_function_privilege('anon','public.portfolio_report_v1()','execute') as public_report,
has_table_privilege('anon','portfolio_metrics.activity','select') as public_activity;
