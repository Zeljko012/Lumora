-- Pogledi za statistiku BEZ ličnih podataka kupaca (ime, adresa, telefon, mejl, napomena se ne vide).
-- Namena: da čet / izveštaj čita samo ove poglede i računa povraćaje i stvarnu zaradu, a ne tabelu sync_docs.
-- Supabase → SQL Editor → New query → nalepi ceo fajl → Run. Sigurno je pokrenuti više puta.
--
-- Formula zarade je ista kao u aplikaciji (Analitika → Čista zarada):
--   zarada = naplaćeno − poštarina koju plaća pošiljalac − troškovi povraćaja − ostali troškovi
-- (troškovi reklama se računaju kao "ostali troškovi" ako ih upišeš u Troškove; "izrada" je procena i nije u zaradi)
-- Datumi su po beogradskom vremenu.

create or replace function public.lum_ts(ms numeric) returns timestamp
language sql immutable as $$
  select (to_timestamp(ms / 1000.0) at time zone 'Europe/Belgrade')
$$;

-- 1) Porudžbine (jedan red = jedna porudžbina, bez ličnih podataka; grad je tu da se vide povraćaji po gradovima)
create or replace view public.lumora_porudzbine with (security_invoker = true) as
select
  (d.data ->> 'number')::int                                   as broj,
  public.lum_ts((d.data ->> 'createdAt')::numeric)             as datum,
  d.data ->> 'status'                                          as status,
  d.data ->> 'source'                                          as izvor,
  d.data ->> 'paymentMethod'                                   as placanje,        -- pouzece | uplaceno
  d.data ->> 'courierId'                                       as kurir,
  d.data -> 'customer' ->> 'city'                              as grad,
  t.komada,
  greatest(0, t.items_total - coalesce((d.data ->> 'discount')::numeric, 0)) as vrednost,
  coalesce((d.data ->> 'discount')::numeric, 0)                as popust,
  coalesce(d.data ->> 'shippingPayer', 'primalac')             as dostavu_placa,   -- primalac | posiljalac
  coalesce((d.data ->> 'shippingPrice')::numeric, 0)           as postarina,
  public.lum_ts(h.poslato)                                     as poslato,
  public.lum_ts(h.naplaceno)                                   as naplaceno,
  public.lum_ts((d.data -> 'returnInfo' ->> 'at')::numeric)    as vraceno,
  coalesce((d.data -> 'returnInfo' ->> 'cost')::numeric, 0)    as trosak_povracaja,
  d.data -> 'returnInfo' ->> 'reason'                          as razlog_povracaja
from public.sync_docs d
cross join lateral (
  select
    coalesce(sum((i ->> 'qty')::numeric * (i ->> 'price')::numeric), 0) as items_total,
    coalesce(sum((i ->> 'qty')::numeric), 0)                            as komada
  from jsonb_array_elements(coalesce(d.data -> 'items', '[]'::jsonb)) i
) t
cross join lateral (
  select
    (select (x ->> 'at')::numeric from jsonb_array_elements(coalesce(d.data -> 'statusHistory', '[]'::jsonb)) with ordinality as e(x, n)
      where x ->> 'status' = 'poslato'   order by n desc limit 1) as poslato,
    (select (x ->> 'at')::numeric from jsonb_array_elements(coalesce(d.data -> 'statusHistory', '[]'::jsonb)) with ordinality as e(x, n)
      where x ->> 'status' = 'naplaceno' order by n desc limit 1) as naplaceno
) h
where d.kind = 'orders'
  and d.data ->> 'deletedAt' is null
  and coalesce((d.data ->> 'demo')::boolean, false) = false;

-- 2) Stavke porudžbina (šta se prodaje, u kojoj boji, sa troškom izrade ako je upisan u katalogu)
create or replace view public.lumora_stavke with (security_invoker = true) as
select
  o.broj,
  o.datum,
  o.status,
  i ->> 'title'                              as proizvod,
  i ->> 'color'                              as boja,
  (i ->> 'qty')::numeric                     as kolicina,
  (i ->> 'price')::numeric                   as cena,
  (i ->> 'qty')::numeric * (i ->> 'price')::numeric as prihod,
  nullif(p.data ->> 'cost', '')::numeric     as trosak_izrade_po_komadu
from public.lumora_porudzbine o
join public.sync_docs d on d.kind = 'orders' and (d.data ->> 'number')::int = o.broj
cross join lateral jsonb_array_elements(coalesce(d.data -> 'items', '[]'::jsonb)) i
left join public.sync_docs p on p.kind = 'products' and p.id = i ->> 'productId';

-- 3) Troškovi (reklame, materijal, ...)
create or replace view public.lumora_troskovi with (security_invoker = true) as
select
  public.lum_ts((data ->> 'date')::numeric) as datum,
  data ->> 'category'                        as kategorija,
  (data ->> 'amount')::numeric               as iznos,
  data ->> 'note'                            as napomena
from public.sync_docs
where kind = 'expenses' and data ->> 'deletedAt' is null;

-- 4) Mesečni pregled: promet, naplaćeno, povraćaji, stvarna zarada
create or replace view public.lumora_mesecno with (security_invoker = true) as
with
  meseci as (
    select date_trunc('month', datum)::date as mesec from public.lumora_porudzbine
    union select date_trunc('month', poslato)::date from public.lumora_porudzbine where poslato is not null
    union select date_trunc('month', naplaceno)::date from public.lumora_porudzbine where naplaceno is not null
    union select date_trunc('month', vraceno)::date from public.lumora_porudzbine where vraceno is not null
    union select date_trunc('month', datum)::date from public.lumora_troskovi
  ),
  promet as (
    select date_trunc('month', datum)::date mesec, count(*) porudzbina, sum(komada) komada, sum(vrednost) promet
    from public.lumora_porudzbine where status <> 'otkazano' group by 1
  ),
  naplaceno as (
    select mesec, sum(iznos) naplaceno from (
      select date_trunc('month', naplaceno)::date mesec, vrednost iznos
        from public.lumora_porudzbine where placanje = 'pouzece' and status = 'naplaceno' and naplaceno is not null
      union all
      select date_trunc('month', datum)::date, vrednost
        from public.lumora_porudzbine where placanje = 'uplaceno' and status <> 'otkazano'
    ) x group by 1
  ),
  dostava as (
    select date_trunc('month', poslato)::date mesec, sum(postarina) dostava
    from public.lumora_porudzbine where dostavu_placa = 'posiljalac' and poslato is not null group by 1
  ),
  povrati as (
    select date_trunc('month', vraceno)::date mesec, count(*) povrata, sum(trosak_povracaja) trosak_povracaja
    from public.lumora_porudzbine where status = 'vraceno' and vraceno is not null group by 1
  ),
  poslato as (
    select date_trunc('month', poslato)::date mesec, count(*) poslato_paketa,
           count(*) filter (where status = 'vraceno') od_toga_vraceno
    from public.lumora_porudzbine where poslato is not null group by 1
  ),
  troskovi as (
    select date_trunc('month', datum)::date mesec, sum(iznos) ostali_troskovi
    from public.lumora_troskovi group by 1
  ),
  izrada as (
    select date_trunc('month', datum)::date mesec, sum(kolicina * trosak_izrade_po_komadu) procena_izrade
    from public.lumora_stavke where status <> 'otkazano' and trosak_izrade_po_komadu is not null group by 1
  )
select
  m.mesec,
  coalesce(p.porudzbina, 0)        as porudzbina,
  coalesce(p.komada, 0)            as komada,
  coalesce(p.promet, 0)            as promet,
  coalesce(n.naplaceno, 0)         as naplaceno,
  coalesce(d.dostava, 0)           as dostava_posiljalac,
  coalesce(r.povrata, 0)           as povrata,
  coalesce(r.trosak_povracaja, 0)  as trosak_povracaja,
  coalesce(s.poslato_paketa, 0)    as poslato_paketa,
  coalesce(s.od_toga_vraceno, 0)   as od_poslatih_vraceno,
  round(100.0 * coalesce(s.od_toga_vraceno, 0) / nullif(s.poslato_paketa, 0), 1) as stopa_povracaja_pct,
  coalesce(t.ostali_troskovi, 0)   as ostali_troskovi,
  coalesce(n.naplaceno, 0) - coalesce(d.dostava, 0) - coalesce(r.trosak_povracaja, 0) - coalesce(t.ostali_troskovi, 0) as zarada,
  coalesce(i.procena_izrade, 0)    as procena_izrade
from meseci m
left join promet p    on p.mesec = m.mesec
left join naplaceno n on n.mesec = m.mesec
left join dostava d   on d.mesec = m.mesec
left join povrati r   on r.mesec = m.mesec
left join poslato s   on s.mesec = m.mesec
left join troskovi t  on t.mesec = m.mesec
left join izrada i    on i.mesec = m.mesec
order by m.mesec desc;

-- Pogledi nisu za javnost: preko sajta (ključ pregledača) se ne mogu čitati.
revoke all on public.lumora_porudzbine, public.lumora_stavke, public.lumora_troskovi, public.lumora_mesecno from anon, authenticated;
