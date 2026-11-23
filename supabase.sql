-- DentaCita · pega todo en Supabase → SQL Editor → Run
create table services(id serial primary key,name text unique not null);
create table profiles(id uuid primary key references auth.users on delete cascade,full_name text,phone text,role text not null default 'paciente' check(role in('paciente','odontologo','recepcion')));
create table patients(id uuid primary key default gen_random_uuid(),profile_id uuid unique references profiles(id) on delete set null,full_name text not null,doc_type text default 'CC',doc_number text,birth_date date,phone text,email text,address text,allergies text,history text,notes text);
create table appointments(id uuid primary key default gen_random_uuid(),patient_id uuid not null references patients(id) on delete cascade,dentist_id uuid not null references profiles(id),service_id int references services(id),starts_at timestamptz not null,status text not null default 'pendiente' check(status in('pendiente','confirmada','atendida','cancelada','no asistió')),reminder_sent boolean not null default false,treatment_note text);
-- evita citas duplicadas del mismo odontólogo a la misma hora
create unique index no_duplicadas on appointments(dentist_id,starts_at) where status<>'cancelada';

create function my_role() returns text language sql stable security definer set search_path=public as $$ select role from profiles where id=auth.uid() $$;
create function is_staff() returns boolean language sql stable security definer set search_path=public as $$ select coalesce(my_role() in('odontologo','recepcion'),false) $$;
-- horas ocupadas sin exponer datos de otros pacientes
create function busy_slots(p_den uuid,p_dia date) returns setof timestamptz language sql security definer set search_path=public as $$
  select starts_at from appointments where dentist_id=p_den and status<>'cancelada' and (starts_at at time zone 'America/Bogota')::date=p_dia $$;

create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare r text:=coalesce(new.raw_user_meta_data->>'role','paciente');
begin
  insert into profiles(id,full_name,phone,role) values(new.id,new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'phone',r);
  if r='paciente' then insert into patients(profile_id,full_name,phone,email) values(new.id,new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'phone',new.email); end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

alter table profiles enable row level security;
alter table services enable row level security;
alter table patients enable row level security;
alter table appointments enable row level security;

create policy pr_sel on profiles for select to authenticated using(id=auth.uid() or is_staff() or role='odontologo');
create policy sv_sel on services for select to authenticated using(true);
create policy sv_all on services for all to authenticated using(is_staff()) with check(is_staff());
create policy pa_staff on patients for all to authenticated using(is_staff()) with check(is_staff());
create policy pa_sel on patients for select to authenticated using(profile_id=auth.uid());
create policy pa_upd on patients for update to authenticated using(profile_id=auth.uid()) with check(profile_id=auth.uid());
create policy ap_staff on appointments for all to authenticated using(is_staff()) with check(is_staff());
create policy ap_sel on appointments for select to authenticated using(patient_id in(select id from patients where profile_id=auth.uid()));
create policy ap_ins on appointments for insert to authenticated with check(patient_id in(select id from patients where profile_id=auth.uid()) and status='pendiente');
create policy ap_upd on appointments for update to authenticated using(patient_id in(select id from patients where profile_id=auth.uid())) with check(patient_id in(select id from patients where profile_id=auth.uid()) and status in('pendiente','cancelada'));

-- DATOS DE EJEMPLO
insert into services(name) values('Limpieza'),('Revisión'),('Ortodoncia'),('Blanqueamiento'),('Urgencia'),('Otro');
insert into patients(full_name,doc_type,doc_number,birth_date,phone,email,address,allergies,history) values
('Ana María Rojas','CC','1001','1990-04-12','+573001112233','ana@ejemplo.com','Cra 7 #10-20','Penicilina','Ninguno'),
('Carlos Gómez','CC','1002','1985-09-30','+573002223344','carlos@ejemplo.com','Cl 45 #8-15',null,'Hipertensión controlada'),
('Laura Pineda','TI','1003','2009-01-22','+573003334455',null,'Sopó, Cundinamarca',null,null),
('Jorge Ramírez','CC','1004','1978-11-05','+573004445566','jorge@ejemplo.com','Cl 100 #15-30','Látex',null),
('Sofía Castro','CE','1005','1995-06-18','+573005556677','sofia@ejemplo.com','Av 68 #22-10',null,null),
('Miguel Torres','CC','1006','1969-02-27','+573006667788',null,'Cra 15 #80-12',null,'Diabetes tipo 2');

-- CITAS DE EJEMPLO: ejecútalo DESPUÉS de registrar un usuario con rol "odontólogo"
with d as(select id from profiles where role='odontologo' limit 1)
insert into appointments(patient_id,dentist_id,service_id,starts_at,status)
select p.id,d.id,(select id from services where name=v.s),((date_trunc('day',now() at time zone 'America/Bogota')+v.o*interval '1 day'+v.h*interval '1 hour') at time zone 'America/Bogota'),v.st
from d,(values('1001','Limpieza',0,9,'atendida'),('1002','Revisión',0,10,'pendiente'),('1003','Ortodoncia',0,11,'cancelada'),('1004','Urgencia',0,14,'no asistió'),('1005','Blanqueamiento',1,9,'pendiente'),('1006','Revisión',1,10,'confirmada')) v(doc,s,o,h,st)
join patients p on p.doc_number=v.doc;
