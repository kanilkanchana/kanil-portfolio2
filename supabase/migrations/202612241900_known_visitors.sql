begin;
create table if not exists portfolio_metrics.known (
 visitor uuid primary key,
 nickname text not null check (char_length(nickname) between 1 and 60),
 counted boolean not null
);
alter table portfolio_metrics.known enable row level security;
revoke all on portfolio_metrics.known from public,anon,authenticated;
create or replace function public.portfolio_label_v1(browser_id uuid, label_text text, include_in_totals boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.admin_users where user_id=auth.uid()) then raise exception 'Admin access required'; end if;
 if not exists(select 1 from portfolio_metrics.visits where visitor=browser_id)
 or exists(select 1 from portfolio_metrics.excluded where visitor=browser_id) then raise exception 'Unknown browser'; end if;
 if label_text is null then
   delete from portfolio_metrics.known where visitor=browser_id;
 else
   insert into portfolio_metrics.known(visitor,nickname,counted) values(browser_id,trim(label_text),include_in_totals)
   on conflict(visitor) do update set nickname=excluded.nickname,counted=excluded.counted;
 end if;
end $$;
revoke all on function public.portfolio_label_v1(uuid,text,boolean) from public,anon;
grant execute on function public.portfolio_label_v1(uuid,text,boolean) to authenticated;

create or replace view portfolio_metrics.audience as
select v.* from portfolio_metrics.visits v where not exists
(select 1 from portfolio_metrics.excluded e where e.visitor=v.visitor)
and not exists(select 1 from portfolio_metrics.known k where k.visitor=v.visitor and not k.counted);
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
    'downloads',(select coalesce(sum(total),0) from portfolio_metrics.counts where metric='cv'),
    'projects',(select jsonb_object_agg(project_id,n) from (select project_id,sum(total) n from portfolio_metrics.counts where metric='project' group by 1) q)
  );
end $$;
revoke all on function public.portfolio_report_v1() from public,anon;
grant execute on function public.portfolio_report_v1() to authenticated;
notify pgrst, 'reload schema';
commit;
select has_function_privilege('anon','public.portfolio_label_v1(uuid,text,boolean)','execute') as public_labels,has_function_privilege('authenticated','public.portfolio_label_v1(uuid,text,boolean)','execute') as signed_in_labels;
