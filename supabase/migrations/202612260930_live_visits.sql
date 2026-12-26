begin;
create table if not exists portfolio_metrics.presence(
 visitor uuid primary key, arrived timestamptz not null, seen timestamptz not null);
create table if not exists portfolio_metrics.cv_log(
 id bigint generated always as identity primary key, visitor uuid, at_time timestamptz not null default now());
alter table portfolio_metrics.presence enable row level security;
alter table portfolio_metrics.cv_log enable row level security;
revoke all on portfolio_metrics.presence,portfolio_metrics.cv_log from public,anon,authenticated;

create or replace function public.portfolio_ping_v3(browser_id uuid,region text,locality text,device_type text)
returns void language plpgsql security definer set search_path='' as $$
declare t timestamptz:=now();
begin
 if browser_id is null or exists(select 1 from portfolio_metrics.excluded where visitor=browser_id) then return; end if;
 insert into portfolio_metrics.presence as p values(browser_id,t,t)
 on conflict(visitor) do update set
 arrived=case when p.seen<t-interval '60 seconds' or (p.seen at time zone 'Asia/Colombo')::date<>(t at time zone 'Asia/Colombo')::date then t else p.arrived end,
 seen=t where p.seen<t-interval '5 seconds';
 if found and exists(select 1 from portfolio_metrics.presence where visitor=browser_id and arrived=t) then
 perform public.portfolio_visit_v2(browser_id,region,locality,device_type);
 end if;
end $$;
create or replace function public.portfolio_cv_v3(browser_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.portfolio_settings where id=1 and content #>> '{cv,visible}'='true') then return; end if;
 perform public.portfolio_record_v1('cv',browser_id,'ZZ',null::bigint);
 insert into portfolio_metrics.cv_log(visitor) values(browser_id);
end $$;
create or replace function public.portfolio_report_v3()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare base jsonb;
begin
 if not exists(select 1 from public.admin_users where user_id=auth.uid()) then raise exception 'Admin required'; end if;
 base:=public.portfolio_report_v1();
 return base||jsonb_build_object(
 'browsers',(select coalesce(jsonb_agg(b||jsonb_build_object('arrived',p.arrived,'seen',p.seen,'watching',coalesce(p.seen>now()-interval '60 seconds',false)) order by p.seen desc nulls last,b->>'last_day' desc),'[]'::jsonb)
 from jsonb_array_elements(base->'browsers') as a(b) left join portfolio_metrics.presence p on p.visitor=(b->>'visitor')::uuid),
 'cvLog',(select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'time',l.at_time,'visitor',case when e.visitor is null then l.visitor end) order by l.id desc),'[]'::jsonb)
 from portfolio_metrics.cv_log l left join portfolio_metrics.excluded e using(visitor)),
 'priorCV',(select coalesce(jsonb_agg(jsonb_build_object('day',c.day,'total',c.total-coalesce(d.n,0)) order by c.day desc),'[]'::jsonb)
 from portfolio_metrics.counts c left join (select (at_time at time zone 'Asia/Colombo')::date as day,count(*) n from portfolio_metrics.cv_log group by 1) d using(day)
 where c.metric='cv' and c.total>coalesce(d.n,0)));
end $$;
revoke all on function public.portfolio_report_v3() from public,anon;
grant execute on function public.portfolio_report_v3() to authenticated;
revoke all on function public.portfolio_ping_v3(uuid,text,text,text),public.portfolio_cv_v3(uuid) from public;
grant execute on function public.portfolio_ping_v3(uuid,text,text,text),public.portfolio_cv_v3(uuid) to anon,authenticated;
notify pgrst,'reload schema';
commit;
select (select sum(total) from portfolio_metrics.counts where metric='cv') downloads,(select count(*) from portfolio_metrics.visits) visits,has_function_privilege('anon','public.portfolio_report_v3()','execute') public_report;