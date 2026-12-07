begin;
create function public.calculate_quote(p_quote uuid) returns numeric language plpgsql security definer set search_path='' as $$
declare q public.quote_requests%rowtype; n integer; opt text; total numeric; base numeric; option_ids jsonb;
begin
 if not public.is_staff() then raise exception 'Staff only'; end if;
 select * into strict q from public.quote_requests where id=p_quote for update;
 if q.status not in ('received','review') then raise exception 'Quote locked'; end if;
 n := coalesce((q.configuration->>'qty')::integer,1);
 if n not between 1 and 999 then raise exception 'Invalid quantity'; end if;
 option_ids := coalesce(q.configuration->'option_ids','[]'::jsonb);
 if jsonb_typeof(option_ids)<>'array' or jsonb_array_length(option_ids)>50 then raise exception 'Invalid options'; end if;
 select p.amount into strict base from public.private_prices p join public.equipment e on e.id=p.item_id where e.id=q.equipment_id and e.active;
 delete from public.quote_lines where quote_id=p_quote;
 insert into public.quote_lines(quote_id,item_id,description,qty,unit_price) select p_quote,e.id,e.name,n,base from public.equipment e where e.id=q.equipment_id;
 for opt in select distinct value from jsonb_array_elements_text(option_ids) loop
 insert into public.quote_lines(quote_id,item_id,description,qty,unit_price)
 select p_quote,o.id,o.name,n,p.amount from public.equipment_options o join public.private_prices p on p.item_id=o.id where o.id=opt and o.equipment_id=q.equipment_id and o.active;
 if not found then raise exception 'Unknown or unpriced option'; end if;
 end loop;
 select sum(qty*unit_price) into total from public.quote_lines where quote_id=p_quote;
 update public.quote_requests set status='review' where id=p_quote;
 return total;
end $$;
revoke all on function public.calculate_quote(uuid) from public,anon;
grant execute on function public.calculate_quote(uuid) to authenticated;
commit;
