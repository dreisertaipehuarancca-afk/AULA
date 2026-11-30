-- AULA · Contenido por unidades/semanas, marcar materiales vistos y entregas tardías

create table public.aula_unidades (
  id bigint generated always as identity primary key,
  curso_id bigint not null references public.aula_cursos(id) on delete cascade,
  titulo text not null check (length(titulo) between 2 and 120),
  descripcion text check (length(descripcion) <= 1000),
  icono text not null default '📘' check (length(icono) <= 8),
  orden int not null default 0,
  creado timestamptz not null default now()
);
create index on public.aula_unidades (curso_id, orden);

alter table public.aula_materiales add column unidad_id bigint references public.aula_unidades(id) on delete set null;
alter table public.aula_tareas add column unidad_id bigint references public.aula_unidades(id) on delete set null;
alter table public.aula_tareas add column tardias boolean not null default true;

create table public.aula_vistos (
  alumno_id uuid not null references public.aula_perfiles(id) on delete cascade,
  material_id bigint not null references public.aula_materiales(id) on delete cascade,
  visto timestamptz not null default now(),
  primary key (alumno_id, material_id)
);

alter table public.aula_unidades enable row level security;
alter table public.aula_vistos enable row level security;
revoke all on public.aula_unidades, public.aula_vistos from anon, authenticated;
grant select, insert, update, delete on public.aula_unidades to authenticated;
grant select on public.aula_vistos to authenticated;
grant select, insert, update, delete on public.aula_unidades, public.aula_vistos to service_role;

create policy uni_ver on public.aula_unidades for select to authenticated using (aula_ve_curso(curso_id));
create policy uni_ins on public.aula_unidades for insert to authenticated with check (aula_dicta(curso_id));
create policy uni_upd on public.aula_unidades for update to authenticated using (aula_dicta(curso_id)) with check (aula_dicta(curso_id));
create policy uni_del on public.aula_unidades for delete to authenticated using (aula_dicta(curso_id));
create policy vis_ver on public.aula_vistos for select to authenticated using (alumno_id = auth.uid());

-- La unidad de un material o tarea debe ser del mismo curso
create or replace function public.aula_unidad_ok() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.unidad_id is not null and not exists (select 1 from aula_unidades u where u.id = new.unidad_id and u.curso_id = new.curso_id) then
    raise exception 'unidad de otro curso';
  end if;
  return new;
end $$;
create trigger mat_unidad before insert or update of unidad_id, curso_id on public.aula_materiales for each row execute function aula_unidad_ok();
create trigger tar_unidad before insert or update of unidad_id, curso_id on public.aula_tareas for each row execute function aula_unidad_ok();
revoke all on function public.aula_unidad_ok() from public, anon, authenticated;

-- Marcar material como visto (alumno)
create or replace function public.aula_ver(p_material bigint) returns text
language plpgsql security definer set search_path = public as $$
declare c bigint;
begin
  if aula_mi_rol() is distinct from 'alumno' then return 'no_alumno'; end if;
  select curso_id into c from aula_materiales where id = p_material;
  if c is null or not aula_ve_curso(c) then return 'no_curso'; end if;
  insert into aula_vistos (alumno_id, material_id) values (auth.uid(), p_material) on conflict do nothing;
  return 'ok';
end $$;
revoke all on function public.aula_ver(bigint) from public, anon;
grant execute on function public.aula_ver(bigint) to authenticated;

-- Entregar: ahora respeta "no se aceptan entregas tardías"
create or replace function public.aula_entregar(p_tarea bigint, p_texto text, p_archivo text default null)
returns text language plpgsql security definer set search_path = public as $$
declare t aula_tareas; e aula_entregas;
begin
  if aula_mi_rol() is distinct from 'alumno' then return 'no_alumno'; end if;
  select * into t from aula_tareas where id = p_tarea;
  if t.id is null or not aula_ve_curso(t.curso_id) then return 'no_curso'; end if;
  if not t.tardias and now() > t.vence then return 'vencida'; end if;
  if coalesce(length(trim(p_texto)), 0) = 0 and p_archivo is null then return 'vacio'; end if;
  if p_archivo is not null and (aula_cid(p_archivo) is distinct from t.curso_id or split_part(p_archivo, '/', 2) <> 'e'
     or split_part(p_archivo, '/', 3) <> auth.uid()::text) then return 'archivo_malo'; end if;
  select * into e from aula_entregas where tarea_id = p_tarea and alumno_id = auth.uid();
  if e.nota is not null then return 'ya_calificada'; end if;
  insert into aula_entregas (tarea_id, alumno_id, texto, archivo)
  values (p_tarea, auth.uid(), left(p_texto, 8000), p_archivo)
  on conflict (tarea_id, alumno_id) do update set texto = excluded.texto, archivo = coalesce(excluded.archivo, aula_entregas.archivo), entregado = now();
  return 'ok';
end $$;
