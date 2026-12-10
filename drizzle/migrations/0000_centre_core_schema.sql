
create type public.app_role as enum ('admin','operations','psychologist','client');
create type public.appointment_status as enum ('Requested','Awaiting Payment','Confirmed','Completed','Cancelled','No-show');
create type public.payment_status as enum ('Awaiting Payment','Payment Submitted','Under Verification','Confirmed / Paid','Rejected','Refunded');
create type public.settlement_status as enum ('Prepared','Approved','Paid','Rejected');

-- ---------- roles ----------
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  role public.app_role not null,
  created_at timestamptz not null default now()
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('admin','operations'))
$$;
create or replace function public.my_role()
returns public.app_role language sql stable security definer set search_path = public as $$
  select role from public.user_roles where user_id = auth.uid()
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated, service_role;
revoke execute on function public.my_role() from public, anon;
grant execute on function public.my_role() to authenticated, service_role;

create policy "Own role or admin reads roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- ---------- psychologists ----------
create table public.psychologists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique,
  name text not null,
  focus_area text not null default '',
  languages text not null default '',
  bio text not null default '',
  fee_pkr integer not null default 5000 check (fee_pkr >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.psychologists to anon;
grant select, insert, update on public.psychologists to authenticated;
grant all on public.psychologists to service_role;
alter table public.psychologists enable row level security;

create or replace function public.my_psychologist_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.psychologists where user_id = auth.uid()
$$;
revoke execute on function public.my_psychologist_id() from public, anon;
grant execute on function public.my_psychologist_id() to authenticated, service_role;

create policy "Public reads active psychologists" on public.psychologists for select to anon using (is_active);
create policy "Signed-in reads psychologists" on public.psychologists for select to authenticated
  using (is_active or user_id = (select auth.uid()) or (select public.is_staff()));
create policy "Admin adds psychologists" on public.psychologists for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin or self updates psychologist" on public.psychologists for update to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.guard_psychologist_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if auth.uid() is not null and not public.has_role(auth.uid(), 'admin')
     and (new.fee_pkr is distinct from old.fee_pkr or new.is_active is distinct from old.is_active or new.user_id is distinct from old.user_id) then
    raise exception 'Only an Admin can change fees, account links or active status';
  end if;
  return new;
end $$;
create trigger psychologists_guard before update on public.psychologists
  for each row execute function public.guard_psychologist_update();

insert into public.psychologists (name, focus_area, languages, bio, fee_pkr) values
  ('Ayesha M.', 'Anxiety & everyday stress', 'English, Urdu', 'A thoughtful, collaborative space to explore what is on your mind.', 5000),
  ('Hamza R.', 'Relationships & communication', 'English, Urdu, Punjabi', 'A supportive conversation, at a pace that feels comfortable for you.', 4500),
  ('Sara K.', 'Personal growth & life transitions', 'English, Urdu', 'Room to reflect on change, reconnect with yourself, and move forward.', 5500);

-- ---------- invitations ----------
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role public.app_role not null,
  psychologist_id uuid references public.psychologists(id) on delete set null,
  invited_by uuid,
  used_at timestamptz,
  used_by uuid,
  created_at timestamptz not null default now()
);
create index invitations_email_idx on public.invitations (lower(email));
create index invitations_psychologist_idx on public.invitations (psychologist_id);
grant select, insert, delete on public.invitations to authenticated;
grant all on public.invitations to service_role;
alter table public.invitations enable row level security;
create policy "Admin reads invitations" on public.invitations for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin creates invitations" on public.invitations for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')) and used_at is null and invited_by = (select auth.uid()));
create policy "Admin removes unused invitations" on public.invitations for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) and used_at is null);

-- ---------- client records (onboarding + matching) ----------
create table public.client_records (
  client_id uuid primary key,
  psychologist_id uuid references public.psychologists(id) on delete set null,
  onboarding_status text not null default 'New' check (onboarding_status in ('New','In progress','Matched','Active','Paused')),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index client_records_psychologist_idx on public.client_records (psychologist_id);
grant select, insert, update on public.client_records to authenticated;
grant all on public.client_records to service_role;
alter table public.client_records enable row level security;
create policy "Client, own psychologist or staff reads client record" on public.client_records for select to authenticated
  using (client_id = (select auth.uid()) or psychologist_id = (select public.my_psychologist_id()) or (select public.is_staff()));
create policy "Staff creates client record" on public.client_records for insert to authenticated
  with check ((select public.is_staff()));
create policy "Staff updates client record" on public.client_records for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- ---------- appointments ----------
create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  psychologist_id uuid not null references public.psychologists(id) on delete cascade,
  starts_at timestamptz not null,
  duration_min integer not null default 50 check (duration_min between 15 and 240),
  is_booked boolean not null default false,
  created_at timestamptz not null default now(),
  unique (psychologist_id, starts_at)
);
create index availability_slots_starts_idx on public.availability_slots (starts_at);
grant select on public.availability_slots to anon;
grant select, insert, delete on public.availability_slots to authenticated;
grant all on public.availability_slots to service_role;
alter table public.availability_slots enable row level security;
create policy "Public reads open future slots" on public.availability_slots for select to anon
  using (not is_booked and starts_at > now());
create policy "Signed-in reads slots" on public.availability_slots for select to authenticated using (true);
create policy "Psychologist or staff adds slots" on public.availability_slots for insert to authenticated
  with check (not is_booked and starts_at > now()
    and (psychologist_id = (select public.my_psychologist_id()) or (select public.is_staff())));
create policy "Psychologist or staff removes open slots" on public.availability_slots for delete to authenticated
  using (not is_booked and (psychologist_id = (select public.my_psychologist_id()) or (select public.is_staff())));

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001),
  client_id uuid not null,
  psychologist_id uuid not null references public.psychologists(id),
  slot_id uuid references public.availability_slots(id) on delete set null,
  starts_at timestamptz not null,
  duration_min integer not null default 50,
  session_type text not null default 'Individual therapy',
  status public.appointment_status not null default 'Awaiting Payment',
  reschedule_requested boolean not null default false,
  reschedule_note text not null default '',
  cancel_reason text not null default '',
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index appointments_client_idx on public.appointments (client_id, starts_at desc);
create index appointments_psychologist_idx on public.appointments (psychologist_id, starts_at desc);
create index appointments_slot_idx on public.appointments (slot_id);
grant select on public.appointments to authenticated;
grant all on public.appointments to service_role;
alter table public.appointments enable row level security;
create policy "Client, own psychologist or staff reads appointments" on public.appointments for select to authenticated
  using (client_id = (select auth.uid()) or psychologist_id = (select public.my_psychologist_id()) or (select public.is_staff()));

create or replace function public.my_client_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select client_id from public.client_records where psychologist_id = public.my_psychologist_id()
  union
  select client_id from public.appointments where psychologist_id = public.my_psychologist_id()
$$;
revoke execute on function public.my_client_ids() from public, anon;
grant execute on function public.my_client_ids() to authenticated, service_role;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  full_name text not null default '',
  email text,
  country text not null default '',
  phone_country_code text not null default '',
  phone text not null default '',
  currency text not null default 'PKR' check (currency in ('PKR','USD','GBP','EUR','SAR','AED')),
  timezone text not null default 'Asia/Karachi',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Own, own clients or staff reads profiles" on public.profiles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()) or user_id in (select public.my_client_ids()));
create policy "Users create own profile" on public.profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Own or staff updates profile" on public.profiles for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()))
  with check (user_id = (select auth.uid()) or (select public.is_staff()));

-- ---------- settings ----------
create table public.settings (
  id boolean primary key default true check (id),
  min_booking_hours integer not null default 24 check (min_booking_hours >= 0),
  centre_share_percent numeric not null default 30 check (centre_share_percent between 0 and 100),
  bank_details text not null default 'Bank transfer details will be shared by the centre.',
  cancellation_policy text not null default 'Please let us know at least 24 hours before your session if you need to cancel or change it.',
  exchange_rates jsonb not null default '{"PKR":1,"USD":278,"GBP":354,"EUR":302,"SAR":74.1,"AED":75.7}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.settings default values;
grant select, update on public.settings to authenticated;
grant all on public.settings to service_role;
alter table public.settings enable row level security;
create policy "Signed-in reads settings" on public.settings for select to authenticated using (true);
create policy "Admin updates settings" on public.settings for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.enforce_advance_booking() returns trigger
language plpgsql security definer set search_path = public as $$
declare _hours integer;
begin
  select min_booking_hours into _hours from public.settings limit 1;
  if new.starts_at < now() + make_interval(hours => coalesce(_hours, 24)) then
    raise exception 'Appointments must be booked at least % hours in advance', coalesce(_hours, 24);
  end if;
  return new;
end $$;
create trigger appointments_advance_booking before insert or update of starts_at on public.appointments
  for each row execute function public.enforce_advance_booking();

-- ---------- settlements & payments ----------
create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 501),
  psychologist_id uuid not null references public.psychologists(id),
  total_pkr numeric not null default 0,
  session_count integer not null default 0,
  status public.settlement_status not null default 'Prepared',
  prepared_by uuid,
  reviewed_by uuid,
  reviewed_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index settlements_psychologist_idx on public.settlements (psychologist_id, created_at desc);
grant select on public.settlements to authenticated;
grant all on public.settlements to service_role;
alter table public.settlements enable row level security;
create policy "Own psychologist or staff reads settlements" on public.settlements for select to authenticated
  using (psychologist_id = (select public.my_psychologist_id()) or (select public.is_staff()));

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 2001),
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  client_id uuid not null,
  psychologist_id uuid not null references public.psychologists(id),
  original_amount numeric not null,
  original_currency text not null,
  exchange_rate numeric not null default 1,
  pkr_equivalent numeric not null,
  psychologist_fee numeric not null,
  centre_share numeric not null,
  refund_amount numeric not null default 0,
  status public.payment_status not null default 'Awaiting Payment',
  reference text not null default '',
  proof_path text,
  submitted_at timestamptz,
  reviewed_by uuid,
  reviewed_at timestamptz,
  settlement_id uuid references public.settlements(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index payments_client_idx on public.payments (client_id, created_at desc);
create index payments_psychologist_idx on public.payments (psychologist_id);
create index payments_settlement_idx on public.payments (settlement_id);
create index payments_status_idx on public.payments (status);
grant select on public.payments to authenticated;
grant all on public.payments to service_role;
alter table public.payments enable row level security;
create policy "Client, own psychologist or staff reads payments" on public.payments for select to authenticated
  using (client_id = (select auth.uid()) or psychologist_id = (select public.my_psychologist_id()) or (select public.is_staff()));

-- ---------- clinical ----------
create table public.clinical_access_requests (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null,
  client_id uuid not null,
  psychologist_id uuid not null references public.psychologists(id) on delete cascade,
  reason text not null,
  status text not null default 'Requested' check (status in ('Requested','Approved','Declined')),
  decided_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index clinical_access_admin_idx on public.clinical_access_requests (admin_user_id, client_id);
create index clinical_access_psychologist_idx on public.clinical_access_requests (psychologist_id);
grant select, insert on public.clinical_access_requests to authenticated;
grant all on public.clinical_access_requests to service_role;
alter table public.clinical_access_requests enable row level security;
create policy "Requesting admin or psychologist reads access requests" on public.clinical_access_requests for select to authenticated
  using (admin_user_id = (select auth.uid()) or psychologist_id = (select public.my_psychologist_id()));
create policy "Admin requests clinical access" on public.clinical_access_requests for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')) and admin_user_id = (select auth.uid())
    and status = 'Requested' and decided_at is null and expires_at is null);

create table public.clinical_notes (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments(id) on delete cascade,
  psychologist_id uuid not null references public.psychologists(id),
  client_id uuid not null,
  body text not null,
  progress smallint check (progress between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index clinical_notes_psychologist_idx on public.clinical_notes (psychologist_id, created_at desc);
create index clinical_notes_client_idx on public.clinical_notes (client_id);
create index clinical_notes_appointment_idx on public.clinical_notes (appointment_id);
grant select, insert, update, delete on public.clinical_notes to authenticated;
grant all on public.clinical_notes to service_role;
alter table public.clinical_notes enable row level security;
create policy "Assigned psychologist or authorised admin reads notes" on public.clinical_notes for select to authenticated
  using (psychologist_id = (select public.my_psychologist_id())
    or ((select public.has_role((select auth.uid()), 'admin')) and client_id in (
      select r.client_id from public.clinical_access_requests r
      where r.admin_user_id = (select auth.uid()) and r.status = 'Approved' and r.expires_at > now())));
create policy "Assigned psychologist writes notes" on public.clinical_notes for insert to authenticated
  with check (psychologist_id = (select public.my_psychologist_id())
    and exists (select 1 from public.appointments a where a.id = appointment_id
      and a.psychologist_id = clinical_notes.psychologist_id and a.client_id = clinical_notes.client_id));
create policy "Assigned psychologist edits notes" on public.clinical_notes for update to authenticated
  using (psychologist_id = (select public.my_psychologist_id()))
  with check (psychologist_id = (select public.my_psychologist_id())
    and exists (select 1 from public.appointments a where a.id = appointment_id
      and a.psychologist_id = clinical_notes.psychologist_id and a.client_id = clinical_notes.client_id));
create policy "Assigned psychologist deletes notes" on public.clinical_notes for delete to authenticated
  using (psychologist_id = (select public.my_psychologist_id()));

-- ---------- audit & notifications ----------
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  actor_role text,
  action text not null,
  entity text not null,
  entity_id text,
  summary text not null default '',
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;
create policy "Admin reads audit log" on public.audit_logs for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  body text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
grant select, update on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "Users read own notifications" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Users mark own notifications" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
declare _row jsonb; _old jsonb; _summary text := '';
begin
  if tg_op = 'DELETE' then _row := to_jsonb(old); else _row := to_jsonb(new); end if;
  if tg_op = 'UPDATE' then
    _old := to_jsonb(old);
    if _row ? 'status' and (_row->>'status') is distinct from (_old->>'status') then
      _summary := 'Status: ' || (_old->>'status') || ' → ' || (_row->>'status');
    elsif _row ? 'role' and (_row->>'role') is distinct from (_old->>'role') then
      _summary := 'Role: ' || (_old->>'role') || ' → ' || (_row->>'role');
    else
      _summary := 'Details updated';
    end if;
  elsif _row ? 'status' then _summary := 'Status: ' || (_row->>'status');
  elsif _row ? 'role' then _summary := 'Role: ' || (_row->>'role');
  end if;
  insert into public.audit_logs (actor_id, actor_role, action, entity, entity_id, summary)
  values (auth.uid(), (select role::text from public.user_roles where user_id = auth.uid()),
          lower(tg_op), tg_table_name, coalesce(_row->>'id', _row->>'client_id', _row->>'user_id'), _summary);
  return null;
end $$;
create trigger audit_user_roles after insert or update or delete on public.user_roles for each row execute function public.audit_row();
create trigger audit_invitations after insert or update or delete on public.invitations for each row execute function public.audit_row();
create trigger audit_psychologists after insert or update or delete on public.psychologists for each row execute function public.audit_row();
create trigger audit_client_records after insert or update on public.client_records for each row execute function public.audit_row();
create trigger audit_appointments after insert or update or delete on public.appointments for each row execute function public.audit_row();
create trigger audit_payments after insert or update or delete on public.payments for each row execute function public.audit_row();
create trigger audit_settlements after insert or update or delete on public.settlements for each row execute function public.audit_row();
create trigger audit_settings after update on public.settings for each row execute function public.audit_row();
create trigger audit_clinical_access after insert or update on public.clinical_access_requests for each row execute function public.audit_row();

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger client_records_touch before update on public.client_records for each row execute function public.touch_updated_at();
create trigger appointments_touch before update on public.appointments for each row execute function public.touch_updated_at();
create trigger payments_touch before update on public.payments for each row execute function public.touch_updated_at();
create trigger clinical_notes_touch before update on public.clinical_notes for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.settings for each row execute function public.touch_updated_at();

create or replace function public._notify(_user uuid, _title text, _body text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if _user is not null then
    insert into public.notifications (user_id, title, body) values (_user, _title, _body);
  end if;
end $$;
create or replace function public._notify_staff(_title text, _body text) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, title, body)
  select user_id, _title, _body from public.user_roles where role in ('admin','operations');
end $$;
revoke execute on function public._notify(uuid, text, text) from public, anon, authenticated;
revoke execute on function public._notify_staff(text, text) from public, anon, authenticated;

-- ---------- sign-in bootstrap (service role only) ----------
create or replace function public.handle_sign_in(_user_id uuid, _email text, _name text) returns void
language plpgsql security definer set search_path = public as $$
declare _inv public.invitations;
begin
  insert into public.profiles (user_id, full_name, email) values (_user_id, coalesce(_name, ''), _email)
  on conflict (user_id) do update set email = coalesce(excluded.email, public.profiles.email);

  select * into _inv from public.invitations
   where used_at is null and _email is not null and lower(email) = lower(_email)
   order by created_at limit 1;
  if found then
    insert into public.user_roles (user_id, role) values (_user_id, _inv.role)
    on conflict (user_id) do update set role = excluded.role;
    update public.invitations set used_at = now(), used_by = _user_id where id = _inv.id;
    if _inv.role = 'psychologist' then
      if _inv.psychologist_id is not null then
        update public.psychologists set user_id = _user_id where id = _inv.psychologist_id and user_id is null;
      end if;
      if not exists (select 1 from public.psychologists where user_id = _user_id) then
        insert into public.psychologists (user_id, name, is_active)
        values (_user_id, coalesce(nullif(_name, ''), split_part(_email, '@', 1)), false);
      end if;
    end if;
  elsif not exists (select 1 from public.user_roles where user_id = _user_id) then
    insert into public.user_roles (user_id, role) values (_user_id, 'client');
    insert into public.client_records (client_id) values (_user_id) on conflict do nothing;
  end if;
end $$;
revoke execute on function public.handle_sign_in(uuid, text, text) from public, anon, authenticated;
grant execute on function public.handle_sign_in(uuid, text, text) to service_role;

-- ---------- workflows ----------
create or replace function public._create_appointment(_client uuid, _slot uuid, _type text) returns uuid
language plpgsql security definer set search_path = public as $$
declare s public.availability_slots; p public.psychologists; st public.settings; prof public.profiles;
        _cur text; _rate numeric; _fee numeric; _appt uuid; _num bigint;
begin
  select * into s from public.availability_slots where id = _slot for update;
  if not found or s.is_booked then raise exception 'This time is no longer available'; end if;
  select * into p from public.psychologists where id = s.psychologist_id and is_active;
  if not found then raise exception 'This psychologist is not currently available'; end if;
  select * into prof from public.profiles where user_id = _client;
  if not found then raise exception 'Client profile not found'; end if;
  if not public.has_role(_client, 'client') then raise exception 'Appointments can only be booked for client accounts'; end if;
  select * into st from public.settings limit 1;
  _cur := coalesce(prof.currency, 'PKR');
  _rate := coalesce((st.exchange_rates->>_cur)::numeric, 1);
  if _rate <= 0 then _rate := 1; end if;

  insert into public.appointments (client_id, psychologist_id, slot_id, starts_at, duration_min, session_type, status, created_by)
  values (_client, p.id, s.id, s.starts_at, s.duration_min, coalesce(nullif(trim(_type), ''), 'Individual therapy'), 'Awaiting Payment', auth.uid())
  returning id, number into _appt, _num;
  update public.availability_slots set is_booked = true where id = s.id;

  _fee := round(p.fee_pkr * (100 - st.centre_share_percent) / 100);
  insert into public.payments (appointment_id, client_id, psychologist_id, original_amount, original_currency, exchange_rate, pkr_equivalent, psychologist_fee, centre_share)
  values (_appt, _client, p.id, round(p.fee_pkr / _rate, 2), _cur, _rate, p.fee_pkr, _fee, p.fee_pkr - _fee);

  insert into public.client_records (client_id, psychologist_id, onboarding_status) values (_client, p.id, 'Matched')
  on conflict (client_id) do update set psychologist_id = coalesce(public.client_records.psychologist_id, excluded.psychologist_id);

  perform public._notify(_client, 'Appointment requested', 'APT-' || _num || ' with ' || p.name || ' is awaiting payment. Please submit your bank-transfer details.');
  perform public._notify(p.user_id, 'New appointment request', 'APT-' || _num || ' has been requested and is awaiting payment.');
  perform public._notify_staff('New appointment request', 'APT-' || _num || ' with ' || p.name || ' is awaiting payment.');
  return _appt;
end $$;
revoke execute on function public._create_appointment(uuid, uuid, text) from public, anon, authenticated;

create or replace function public.book_appointment(_slot_id uuid, _session_type text) returns uuid
language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'client') then raise exception 'Only clients can book their own appointments'; end if;
  return public._create_appointment(auth.uid(), _slot_id, _session_type);
end $$;

create or replace function public.staff_schedule_appointment(_client_id uuid, _slot_id uuid, _session_type text) returns uuid
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'Not authorised'; end if;
  return public._create_appointment(_client_id, _slot_id, _session_type);
end $$;

create or replace function public.submit_payment_proof(_payment_id uuid, _reference text, _proof_path text) returns void
language plpgsql security definer set search_path = public as $$
declare pay public.payments; _num bigint;
begin
  select * into pay from public.payments where id = _payment_id for update;
  if not found or pay.client_id <> auth.uid() then raise exception 'Payment not found'; end if;
  if pay.status not in ('Awaiting Payment', 'Rejected') then raise exception 'Payment details have already been submitted'; end if;
  if coalesce(trim(_reference), '') = '' then raise exception 'Please enter your transfer reference'; end if;
  if _proof_path is not null and split_part(_proof_path, '/', 1) <> auth.uid()::text then raise exception 'Invalid proof file'; end if;
  update public.payments set status = 'Payment Submitted', reference = trim(_reference),
    proof_path = coalesce(_proof_path, proof_path), submitted_at = now() where id = _payment_id;
  select number into _num from public.appointments where id = pay.appointment_id;
  perform public._notify(auth.uid(), 'Payment details received', 'Your transfer for APT-' || _num || ' will be checked by the centre. It is not confirmed yet.');
  perform public._notify_staff('Payment to verify', 'Transfer details were submitted for APT-' || _num || '.');
end $$;

create or replace function public.review_payment(_payment_id uuid, _status public.payment_status) returns void
language plpgsql security definer set search_path = public as $$
declare pay public.payments; appt public.appointments; _psy_user uuid;
begin
  if not public.is_staff() then raise exception 'Not authorised'; end if;
  select * into pay from public.payments where id = _payment_id for update;
  if not found then raise exception 'Payment not found'; end if;
  select * into appt from public.appointments where id = pay.appointment_id for update;
  select user_id into _psy_user from public.psychologists where id = pay.psychologist_id;

  if _status = 'Under Verification' then
    if pay.status <> 'Payment Submitted' then raise exception 'Only submitted payments can be moved to verification'; end if;
    update public.payments set status = _status, reviewed_by = auth.uid(), reviewed_at = now() where id = _payment_id;
  elsif _status = 'Confirmed / Paid' then
    if pay.status not in ('Payment Submitted', 'Under Verification') then raise exception 'Only submitted payments can be confirmed'; end if;
    update public.payments set status = _status, reviewed_by = auth.uid(), reviewed_at = now() where id = _payment_id;
    if appt.status in ('Requested', 'Awaiting Payment') then
      update public.appointments set status = 'Confirmed' where id = appt.id;
    end if;
    perform public._notify(pay.client_id, 'Payment confirmed', 'Your payment for APT-' || appt.number || ' is confirmed and your appointment is booked.');
    perform public._notify(_psy_user, 'Appointment confirmed', 'APT-' || appt.number || ' is confirmed.');
  elsif _status = 'Rejected' then
    if pay.status not in ('Payment Submitted', 'Under Verification') then raise exception 'Only submitted payments can be rejected'; end if;
    update public.payments set status = _status, reviewed_by = auth.uid(), reviewed_at = now() where id = _payment_id;
    perform public._notify(pay.client_id, 'Payment could not be verified', 'We could not match your transfer for APT-' || appt.number || '. Please re-submit your details.');
  elsif _status = 'Refunded' then
    if not public.has_role(auth.uid(), 'admin') then raise exception 'Only an Admin can record a refund'; end if;
    if pay.status <> 'Confirmed / Paid' then raise exception 'Only confirmed payments can be refunded'; end if;
    if pay.settlement_id is not null then raise exception 'This payment is already part of a settlement'; end if;
    update public.payments set status = _status, refund_amount = pkr_equivalent, psychologist_fee = 0, centre_share = 0,
      reviewed_by = auth.uid(), reviewed_at = now() where id = _payment_id;
    if appt.status not in ('Completed', 'No-show', 'Cancelled') then
      update public.appointments set status = 'Cancelled', cancel_reason = 'Payment refunded' where id = appt.id;
      update public.availability_slots set is_booked = false where id = appt.slot_id;
    end if;
    perform public._notify(pay.client_id, 'Payment refunded', 'Your payment for APT-' || appt.number || ' has been refunded.');
  else
    raise exception 'Unsupported payment status';
  end if;
end $$;

create or replace function public.cancel_appointment(_appointment_id uuid, _reason text) returns void
language plpgsql security definer set search_path = public as $$
declare appt public.appointments; _psy_user uuid;
begin
  select * into appt from public.appointments where id = _appointment_id for update;
  if not found or not (appt.client_id = auth.uid() or public.is_staff()) then raise exception 'Appointment not found'; end if;
  if appt.status in ('Completed', 'Cancelled', 'No-show') then raise exception 'This appointment can no longer be cancelled'; end if;
  update public.appointments set status = 'Cancelled', cancel_reason = coalesce(_reason, ''), reschedule_requested = false where id = appt.id;
  update public.availability_slots set is_booked = false where id = appt.slot_id;
  select user_id into _psy_user from public.psychologists where id = appt.psychologist_id;
  perform public._notify(appt.client_id, 'Appointment cancelled', 'APT-' || appt.number || ' has been cancelled.');
  perform public._notify(_psy_user, 'Appointment cancelled', 'APT-' || appt.number || ' has been cancelled.');
  perform public._notify_staff('Appointment cancelled', 'APT-' || appt.number || ' was cancelled. Check whether a refund is due.');
end $$;

create or replace function public.request_reschedule(_appointment_id uuid, _note text) returns void
language plpgsql security definer set search_path = public as $$
declare appt public.appointments;
begin
  select * into appt from public.appointments where id = _appointment_id for update;
  if not found or appt.client_id <> auth.uid() then raise exception 'Appointment not found'; end if;
  if appt.status in ('Completed', 'Cancelled', 'No-show') then raise exception 'This appointment can no longer be changed'; end if;
  update public.appointments set reschedule_requested = true, reschedule_note = coalesce(_note, '') where id = appt.id;
  perform public._notify_staff('Reschedule requested', 'The client asked to move APT-' || appt.number || '.');
end $$;

create or replace function public.reschedule_appointment(_appointment_id uuid, _slot_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare appt public.appointments; s public.availability_slots; _psy_user uuid;
begin
  if not public.is_staff() then raise exception 'Not authorised'; end if;
  select * into appt from public.appointments where id = _appointment_id for update;
  if not found then raise exception 'Appointment not found'; end if;
  if appt.status in ('Completed', 'Cancelled', 'No-show') then raise exception 'This appointment can no longer be changed'; end if;
  select * into s from public.availability_slots where id = _slot_id for update;
  if not found or s.is_booked then raise exception 'This time is no longer available'; end if;
  if s.psychologist_id <> appt.psychologist_id then raise exception 'Choose a time with the same psychologist'; end if;
  update public.availability_slots set is_booked = false where id = appt.slot_id;
  update public.availability_slots set is_booked = true where id = s.id;
  update public.appointments set slot_id = s.id, starts_at = s.starts_at, duration_min = s.duration_min,
    reschedule_requested = false, reschedule_note = '' where id = appt.id;
  select user_id into _psy_user from public.psychologists where id = appt.psychologist_id;
  perform public._notify(appt.client_id, 'Appointment rescheduled', 'APT-' || appt.number || ' has a new time. Please check your appointments.');
  perform public._notify(_psy_user, 'Appointment rescheduled', 'APT-' || appt.number || ' has a new time.');
end $$;

create or replace function public.record_session_outcome(_appointment_id uuid, _outcome public.appointment_status) returns void
language plpgsql security definer set search_path = public as $$
declare appt public.appointments;
begin
  select * into appt from public.appointments where id = _appointment_id for update;
  if not found or not (appt.psychologist_id = public.my_psychologist_id() or public.has_role(auth.uid(), 'admin')) then
    raise exception 'Appointment not found';
  end if;
  if _outcome not in ('Completed', 'No-show') then raise exception 'Unsupported outcome'; end if;
  if appt.status <> 'Confirmed' then raise exception 'Only confirmed appointments can be marked completed or no-show'; end if;
  if not exists (select 1 from public.payments where appointment_id = appt.id and status = 'Confirmed / Paid') then
    raise exception 'Payment has not been confirmed for this appointment';
  end if;
  update public.appointments set status = _outcome where id = appt.id;
end $$;

create or replace function public.prepare_settlement(_psychologist_id uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare _id uuid; _total numeric; _count integer; _psy_user uuid;
begin
  if not public.is_staff() then raise exception 'Not authorised'; end if;
  select coalesce(sum(p.psychologist_fee), 0), count(*) into _total, _count
    from public.payments p join public.appointments a on a.id = p.appointment_id
   where p.psychologist_id = _psychologist_id and p.status = 'Confirmed / Paid'
     and a.status = 'Completed' and p.settlement_id is null;
  if _count = 0 then raise exception 'There are no completed, paid sessions waiting for settlement'; end if;
  insert into public.settlements (psychologist_id, total_pkr, session_count, prepared_by)
  values (_psychologist_id, _total, _count, auth.uid()) returning id into _id;
  update public.payments p set settlement_id = _id from public.appointments a
   where a.id = p.appointment_id and p.psychologist_id = _psychologist_id and p.status = 'Confirmed / Paid'
     and a.status = 'Completed' and p.settlement_id is null;
  select user_id into _psy_user from public.psychologists where id = _psychologist_id;
  perform public._notify(_psy_user, 'Settlement prepared', 'A settlement of PKR ' || _total || ' is awaiting Admin approval.');
  return _id;
end $$;

create or replace function public.review_settlement(_settlement_id uuid, _status public.settlement_status) returns void
language plpgsql security definer set search_path = public as $$
declare s public.settlements; _psy_user uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only an Admin can review settlements'; end if;
  select * into s from public.settlements where id = _settlement_id for update;
  if not found then raise exception 'Settlement not found'; end if;
  if _status = 'Approved' and s.status = 'Prepared' then
    update public.settlements set status = 'Approved', reviewed_by = auth.uid(), reviewed_at = now() where id = s.id;
  elsif _status = 'Rejected' and s.status = 'Prepared' then
    update public.settlements set status = 'Rejected', reviewed_by = auth.uid(), reviewed_at = now() where id = s.id;
    update public.payments set settlement_id = null where settlement_id = s.id;
  elsif _status = 'Paid' and s.status = 'Approved' then
    update public.settlements set status = 'Paid', paid_at = now() where id = s.id;
  else
    raise exception 'This settlement cannot be moved to %', _status;
  end if;
  select user_id into _psy_user from public.psychologists where id = s.psychologist_id;
  perform public._notify(_psy_user, 'Settlement ' || lower(_status::text), 'Settlement SET-' || s.number || ' is now ' || lower(_status::text) || '.');
end $$;

create or replace function public.set_user_role(_user_id uuid, _role public.app_role) returns void
language plpgsql security definer set search_path = public as $$
declare prof public.profiles;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only an Admin can change roles'; end if;
  if _user_id = auth.uid() then raise exception 'You cannot change your own role'; end if;
  select * into prof from public.profiles where user_id = _user_id;
  if not found then raise exception 'Account not found'; end if;
  insert into public.user_roles (user_id, role) values (_user_id, _role)
  on conflict (user_id) do update set role = excluded.role;
  if _role = 'psychologist' and not exists (select 1 from public.psychologists where user_id = _user_id) then
    insert into public.psychologists (user_id, name, is_active)
    values (_user_id, coalesce(nullif(prof.full_name, ''), split_part(coalesce(prof.email, 'Psychologist'), '@', 1)), false);
  end if;
  if _role = 'client' then
    insert into public.client_records (client_id) values (_user_id) on conflict do nothing;
  end if;
  perform public._notify(_user_id, 'Your access has changed', 'Your role is now ' || _role::text || '.');
end $$;

create or replace function public.decide_clinical_access(_request_id uuid, _approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare r public.clinical_access_requests;
begin
  select * into r from public.clinical_access_requests where id = _request_id for update;
  if not found or r.psychologist_id <> public.my_psychologist_id() then raise exception 'Request not found'; end if;
  if r.status <> 'Requested' then raise exception 'This request has already been decided'; end if;
  update public.clinical_access_requests set status = case when _approve then 'Approved' else 'Declined' end,
    decided_at = now(), expires_at = case when _approve then now() + interval '7 days' else null end where id = r.id;
  perform public._notify(r.admin_user_id, 'Clinical access ' || case when _approve then 'approved' else 'declined' end,
    case when _approve then 'You can read this client''s notes for 7 days.' else 'The psychologist declined the request.' end);
end $$;

create or replace function public.guard_clinical_access_request() returns trigger
language plpgsql security definer set search_path = public as $$
declare _psy_user uuid;
begin
  if not exists (select 1 from public.client_records where client_id = new.client_id and psychologist_id = new.psychologist_id)
     and not exists (select 1 from public.appointments where client_id = new.client_id and psychologist_id = new.psychologist_id) then
    raise exception 'This psychologist is not assigned to this client';
  end if;
  select user_id into _psy_user from public.psychologists where id = new.psychologist_id;
  perform public._notify(_psy_user, 'Clinical access requested', 'An Admin asked to read a client''s notes. Reason: ' || new.reason);
  return new;
end $$;
create trigger clinical_access_guard before insert on public.clinical_access_requests
  for each row execute function public.guard_clinical_access_request();

do $$
declare f text;
begin
  foreach f in array array[
    'public.book_appointment(uuid, text)',
    'public.staff_schedule_appointment(uuid, uuid, text)',
    'public.submit_payment_proof(uuid, text, text)',
    'public.review_payment(uuid, public.payment_status)',
    'public.cancel_appointment(uuid, text)',
    'public.request_reschedule(uuid, text)',
    'public.reschedule_appointment(uuid, uuid)',
    'public.record_session_outcome(uuid, public.appointment_status)',
    'public.prepare_settlement(uuid)',
    'public.review_settlement(uuid, public.settlement_status)',
    'public.set_user_role(uuid, public.app_role)',
    'public.decide_clinical_access(uuid, boolean)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
  foreach f in array array[
    'public.guard_psychologist_update()', 'public.enforce_advance_booking()', 'public.audit_row()',
    'public.touch_updated_at()', 'public.guard_clinical_access_request()'
  ] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;
