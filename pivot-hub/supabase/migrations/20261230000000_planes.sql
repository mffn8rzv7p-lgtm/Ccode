-- Bong v2 · Plan anual de contenido (estrategia → calendario → parrillas → guiones)
-- Requiere las migraciones anteriores (hub_briefs, hub_parrillas y hub_publicaciones).

-- 1. Planes: uno por cliente y año
create table if not exists public.hub_planes (
  id uuid primary key default gen_random_uuid(),
  creado_por uuid not null default auth.uid() references auth.users (id),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  cliente text not null check (char_length(cliente) between 1 and 120),
  anio integer not null check (anio between 2024 and 2100),
  brief_id uuid references public.hub_briefs (id) on delete set null,
  redes text[] not null default '{instagram}',
  -- lo que escribió el equipo al crear el plan: objetivo, oferta, publico, notas
  contexto jsonb not null default '{}'::jsonb,
  -- etapa 1: objetivo de venta, público, oferta, mensaje y pilares
  estrategia jsonb,
  estrategia_aprobada_por text,
  estrategia_aprobada_en timestamptz,
  -- etapa 2: { meses: [12] }
  calendario jsonb,
  calendario_aprobado_por text,
  calendario_aprobado_en timestamptz
);

-- 2. Etapa 3: cada mes del plan crea como máximo una parrilla
alter table public.hub_parrillas
  add column if not exists plan_id uuid references public.hub_planes (id) on delete set null;
create unique index if not exists hub_parrillas_plan_mes_idx on public.hub_parrillas (plan_id, mes) where plan_id is not null;

-- 3. Etapa 4: guiones de los videos de cada parrilla.
--    Si la publicación se borra, el guion se conserva (queda sin publicación).
create table if not exists public.hub_guiones (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.hub_planes (id) on delete cascade,
  publicacion_id uuid unique references public.hub_publicaciones (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  mes date not null check (extract(day from mes) = 1),
  titulo text not null default '',
  pilar text,
  duracion_seg integer,
  gancho text not null default '',
  -- [{ plano, dice, texto_pantalla }]
  escenas jsonb not null default '[]'::jsonb,
  llamado text not null default '',
  produccion text,
  estado text not null default 'borrador' check (estado in ('borrador', 'aprobado')),
  orden integer not null default 0
);
create index if not exists hub_guiones_plan_mes_idx on public.hub_guiones (plan_id, mes);

-- 4. Fecha de actualización y reglas de acceso (mismo patrón de las demás apps)
do $$
declare t text;
begin
  foreach t in array array['hub_planes', 'hub_guiones'] loop
    execute format('create trigger %I before update on public.%I for each row execute function public.hub_tocar_actualizado_en()', t || '_actualizado_en', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.hub_es_miembro())', 'hub_miembros leen ' || t, t);
    execute format('create policy %I on public.%I for update to authenticated using (public.hub_es_miembro()) with check (public.hub_es_miembro())', 'hub_miembros actualizan ' || t, t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.hub_es_miembro())', 'hub_miembros borran ' || t, t);
  end loop;
end;
$$;

create policy "hub_miembros crean hub_planes" on public.hub_planes for insert to authenticated
  with check (public.hub_es_miembro() and creado_por = auth.uid());
create policy "hub_miembros crean hub_guiones" on public.hub_guiones for insert to authenticated
  with check (public.hub_es_miembro());
