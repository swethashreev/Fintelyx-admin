-- ============================================================================
-- Fintelyx Admin & Client Portal Shared Schema Migration (Corrected for TEXT role)
-- File: supabase/migrations/20261224000001_fintelyx_schema.sql
--
-- Non-destructive & idempotent:
--   - Preserves the existing public.profiles table and its TEXT `role` column.
--   - Does NOT overwrite or reset existing admin accounts.
--   - Uses explicit ::text casts whenever reading/comparing profiles.role so
--     every function and RLS policy works seamlessly with TEXT role values.
--   - Grants table/function privileges to `authenticated` while RLS enforces
--     row-level access.
--   - Splits record_response_submission into BEFORE and AFTER triggers to
--     prevent submission_records_response_id_fkey violations.
-- ============================================================================

-- 1. ENUMS (for new tables and current_user_role return type)
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('admin', 'adviser', 'client');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.client_status as enum ('pending', 'in_progress', 'complete');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.response_status as enum ('draft', 'submitted');
exception
  when duplicate_object then null;
end $$;

-- 2. TABLES
-- ----------------------------------------------------------------------------

-- 2.1 profiles (preserves existing table and TEXT role column)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'client',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.2 client_profiles
create table if not exists public.client_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null check (length(trim(both from full_name)) > 0),
  email text not null check (position('@'::text in email) > 1),
  phone text not null default '',
  status public.client_status not null default 'pending'::public.client_status,
  completion smallint not null default 0 check (completion >= 0 and completion <= 100),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);

-- 2.3 adviser_client_assignments
create table if not exists public.adviser_client_assignments (
  adviser_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid not null references public.client_profiles(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (adviser_id, client_id)
);

-- 2.4 financial_checklist_sections
create table if not exists public.financial_checklist_sections (
  id uuid primary key default gen_random_uuid(),
  section_number smallint not null unique check (section_number >= 1 and section_number <= 12),
  title text not null,
  form_schema jsonb not null default '[]'::jsonb check (jsonb_typeof(form_schema) = 'array'::text),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.5 client_financial_responses
create table if not exists public.client_financial_responses (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.client_profiles(id) on delete cascade,
  section_id uuid not null references public.financial_checklist_sections(id),
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'::text),
  status public.response_status not null default 'draft'::public.response_status,
  saved_at timestamptz not null default now(),
  submitted_at timestamptz,
  unique (client_id, section_id),
  constraint client_financial_responses_check check (
    (status = 'draft'::public.response_status and submitted_at is null)
    or (status = 'submitted'::public.response_status and submitted_at is not null)
  )
);

-- 2.6 submission_records
create table if not exists public.submission_records (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.client_profiles(id) on delete cascade,
  section_id uuid not null references public.financial_checklist_sections(id),
  response_id uuid not null references public.client_financial_responses(id),
  submitted_by uuid not null references public.profiles(id),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'::text),
  submitted_at timestamptz not null default now()
);

-- 2.7 activity_logs
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id),
  client_id uuid references public.client_profiles(id) on delete cascade,
  action text not null check (length(action) >= 1 and length(action) <= 120),
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'::text),
  created_at timestamptz not null default now()
);

-- 3. INDEXES
-- ----------------------------------------------------------------------------
create index if not exists idx_client_profiles_status on public.client_profiles(status);
create index if not exists idx_client_profiles_created_by on public.client_profiles(created_by);
create index if not exists idx_assignments_client_id on public.adviser_client_assignments(client_id);
create index if not exists idx_responses_client_id on public.client_financial_responses(client_id);
create index if not exists idx_responses_section_id on public.client_financial_responses(section_id);
create index if not exists idx_submissions_client_id on public.submission_records(client_id);
create index if not exists idx_submissions_section_id on public.submission_records(section_id);
create index if not exists idx_submissions_response_id on public.submission_records(response_id);
create index if not exists idx_activity_logs_client_id on public.activity_logs(client_id);
create index if not exists idx_activity_logs_created_at on public.activity_logs(created_at desc);

-- 4. FUNCTIONS
-- ----------------------------------------------------------------------------

-- Compatible with TEXT (or enum) profiles.role via explicit cast.
create or replace function public.current_user_role()
returns public.user_role
language sql
stable security definer
set search_path to 'public'
as $$
  select case
    when lower(trim(role::text)) in ('admin', 'adviser', 'client')
      then lower(trim(role::text))::public.user_role
    else null
  end
  from public.profiles
  where id = (select auth.uid())
$$;

create or replace function public.can_access_client(target_client_id uuid)
returns boolean
language sql
stable security definer
set search_path to 'public'
as $$
  select
    public.current_user_role() = 'admin'::public.user_role
    or exists (
      select 1
      from public.client_profiles cp
      where cp.id = target_client_id and cp.user_id = (select auth.uid())
    )
    or exists (
      select 1
      from public.adviser_client_assignments a
      where a.client_id = target_client_id and a.adviser_id = (select auth.uid())
    )
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.prevent_adviser_client_account_reassignment()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  if old.user_id is distinct from new.user_id
     and public.current_user_role() <> 'admin'::public.user_role then
    raise exception 'Only an administrator can link a client account';
  end if;
  return new;
end;
$$;

create or replace function public.create_profile_for_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'client'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.save_client_profile(
  p_client_id uuid,
  p_full_name text,
  p_email text,
  p_phone text,
  p_adviser_id uuid
)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  saved_client_id uuid;
  saved_action text;
begin
  if public.current_user_role() not in ('admin'::public.user_role, 'adviser'::public.user_role) then
    raise exception 'Only advisers and administrators can manage client profiles';
  end if;
  if length(trim(p_full_name)) = 0 or position('@' in p_email) < 2 then
    raise exception 'A client name and valid email address are required';
  end if;
  if p_adviser_id is null then
    raise exception 'An adviser assignment is required';
  end if;
  if public.current_user_role() = 'adviser'::public.user_role and p_adviser_id <> (select auth.uid()) then
    raise exception 'Advisers may only assign clients to themselves';
  end if;
  if not exists (
    select 1 from public.profiles p
    where p.id = p_adviser_id and lower(trim(p.role::text)) in ('admin', 'adviser')
  ) then
    raise exception 'The selected user is not an adviser';
  end if;

  if p_client_id is null then
    insert into public.client_profiles (full_name, email, phone, created_by)
    values (trim(p_full_name), lower(trim(p_email)), coalesce(trim(p_phone), ''), (select auth.uid()))
    returning id into saved_client_id;
    saved_action := 'client_created';
  else
    if not public.can_access_client(p_client_id) then
      raise exception 'You are not assigned to this client';
    end if;
    update public.client_profiles
    set full_name = trim(p_full_name),
        email = lower(trim(p_email)),
        phone = coalesce(trim(p_phone), '')
    where id = p_client_id
    returning id into saved_client_id;
    if saved_client_id is null then
      raise exception 'Client profile was not found';
    end if;
    saved_action := 'client_profile_updated';
  end if;

  if public.current_user_role() = 'admin'::public.user_role then
    delete from public.adviser_client_assignments
    where client_id = saved_client_id and adviser_id <> p_adviser_id;
  end if;

  insert into public.adviser_client_assignments (adviser_id, client_id)
  values (p_adviser_id, saved_client_id)
  on conflict (adviser_id, client_id) do nothing;

  insert into public.activity_logs (actor_id, client_id, action)
  values ((select auth.uid()), saved_client_id, saved_action);

  return saved_client_id;
end;
$$;

-- Trigger helper: sets submitted_at BEFORE insert/update
create or replace function public.prepare_response_submission()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.status = 'submitted'::public.response_status
     and (tg_op = 'INSERT' or old.status is distinct from 'submitted'::public.response_status) then
    new.submitted_at = coalesce(new.submitted_at, now());
  elsif new.status = 'draft'::public.response_status then
    new.submitted_at = null;
  end if;
  return new;
end;
$$;

-- Trigger helper: records submission_records & updates progress AFTER insert/update
create or replace function public.record_response_submission_after()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  total_sections integer;
  submitted_sections integer;
begin
  if new.status = 'submitted'::public.response_status
     and (tg_op = 'INSERT' or old.status is distinct from 'submitted'::public.response_status) then
    insert into public.submission_records (
      client_id, section_id, response_id, submitted_by, snapshot, submitted_at
    )
    values (
      new.client_id, new.section_id, new.id, (select auth.uid()), new.answers, coalesce(new.submitted_at, now())
    );

    insert into public.activity_logs (actor_id, client_id, action, details)
    values (
      (select auth.uid()),
      new.client_id,
      'section_submitted',
      jsonb_build_object('section_id', new.section_id)
    );
  end if;

  select count(*)
  into total_sections
  from public.financial_checklist_sections
  where is_published;

  select count(distinct r.section_id)
  into submitted_sections
  from public.client_financial_responses r
  join public.financial_checklist_sections s on s.id = r.section_id
  where r.client_id = new.client_id
    and r.status = 'submitted'::public.response_status
    and s.is_published;

  update public.client_profiles
  set completion = case when total_sections = 0 then 0 else round(submitted_sections * 100.0 / total_sections)::smallint end,
      status = case
        when total_sections > 0 and submitted_sections = total_sections then 'complete'::public.client_status
        when submitted_sections > 0 then 'in_progress'::public.client_status
        else 'pending'::public.client_status
      end,
      last_activity_at = now()
  where id = new.client_id;

  return new;
end;
$$;

-- 5. TRIGGERS
-- ----------------------------------------------------------------------------
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists client_profiles_set_updated_at on public.client_profiles;
create trigger client_profiles_set_updated_at
  before update on public.client_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists checklist_sections_set_updated_at on public.financial_checklist_sections;
create trigger checklist_sections_set_updated_at
  before update on public.financial_checklist_sections
  for each row execute function public.set_updated_at();

drop trigger if exists client_account_link_admin_only on public.client_profiles;
create trigger client_account_link_admin_only
  before update of user_id on public.client_profiles
  for each row execute function public.prevent_adviser_client_account_reassignment();

drop trigger if exists response_prepare_submission on public.client_financial_responses;
create trigger response_prepare_submission
  before insert or update of status on public.client_financial_responses
  for each row execute function public.prepare_response_submission();

drop trigger if exists response_record_submission on public.client_financial_responses;
create trigger response_record_submission
  after insert or update of status on public.client_financial_responses
  for each row execute function public.record_response_submission_after();

-- 6. GRANTS (RLS enforces row-level access)
-- ----------------------------------------------------------------------------
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.client_profiles to authenticated;
grant select, insert, update, delete on public.adviser_client_assignments to authenticated;
grant select, insert, update, delete on public.financial_checklist_sections to authenticated;
grant select, insert, update, delete on public.client_financial_responses to authenticated;
grant select on public.submission_records to authenticated;
grant select, insert on public.activity_logs to authenticated;

grant execute on function public.current_user_role() to authenticated;
grant execute on function public.can_access_client(uuid) to authenticated;
grant execute on function public.save_client_profile(uuid, text, text, text, uuid) to authenticated;

-- 7. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.client_profiles enable row level security;
alter table public.adviser_client_assignments enable row level security;
alter table public.financial_checklist_sections enable row level security;
alter table public.client_financial_responses enable row level security;
alter table public.submission_records enable row level security;
alter table public.activity_logs enable row level security;

-- profiles (uses ::text comparison so TEXT role column never throws type mismatch)
drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles
  for select to authenticated
  using ((id = (select auth.uid())) or (public.current_user_role() = 'admin'::public.user_role));

drop policy if exists profiles_update_self_without_role_change on public.profiles;
create policy profiles_update_self_without_role_change on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (
    (id = (select auth.uid()))
    and (lower(trim(role::text)) = public.current_user_role()::text)
  );

-- client_profiles
drop policy if exists clients_read_authorized on public.client_profiles;
create policy clients_read_authorized on public.client_profiles
  for select to authenticated
  using (public.can_access_client(id));

drop policy if exists clients_create_by_adviser_or_admin on public.client_profiles;
create policy clients_create_by_adviser_or_admin on public.client_profiles
  for insert to authenticated
  with check (
    (public.current_user_role() = any (array['admin'::public.user_role, 'adviser'::public.user_role]))
    and (created_by = (select auth.uid()))
  );

drop policy if exists clients_update_authorized on public.client_profiles;
create policy clients_update_authorized on public.client_profiles
  for update to authenticated
  using (
    public.can_access_client(id)
    and ((public.current_user_role() = any (array['admin'::public.user_role, 'adviser'::public.user_role])) or (user_id = (select auth.uid())))
  )
  with check (
    public.can_access_client(id)
    and ((public.current_user_role() = any (array['admin'::public.user_role, 'adviser'::public.user_role])) or (user_id = (select auth.uid())))
  );

drop policy if exists clients_delete_admin on public.client_profiles;
create policy clients_delete_admin on public.client_profiles
  for delete to authenticated
  using (public.current_user_role() = 'admin'::public.user_role);

-- adviser_client_assignments
drop policy if exists assignments_read_authorized on public.adviser_client_assignments;
create policy assignments_read_authorized on public.adviser_client_assignments
  for select to authenticated
  using (public.can_access_client(client_id));

drop policy if exists assignments_create_self_or_admin on public.adviser_client_assignments;
create policy assignments_create_self_or_admin on public.adviser_client_assignments
  for insert to authenticated
  with check (
    (public.current_user_role() = 'admin'::public.user_role and exists (
      select 1 from public.profiles p
      where p.id = adviser_client_assignments.adviser_id
        and lower(trim(p.role::text)) in ('admin', 'adviser')
    ))
    or (
      adviser_id = (select auth.uid())
      and public.current_user_role() = 'adviser'::public.user_role
      and exists (
        select 1 from public.client_profiles cp
        where cp.id = adviser_client_assignments.client_id
          and cp.created_by = (select auth.uid())
      )
    )
  );

drop policy if exists assignments_update_admin on public.adviser_client_assignments;
create policy assignments_update_admin on public.adviser_client_assignments
  for update to authenticated
  using (public.current_user_role() = 'admin'::public.user_role)
  with check (public.current_user_role() = 'admin'::public.user_role);

drop policy if exists assignments_delete_admin on public.adviser_client_assignments;
create policy assignments_delete_admin on public.adviser_client_assignments
  for delete to authenticated
  using (public.current_user_role() = 'admin'::public.user_role);

-- financial_checklist_sections
drop policy if exists checklist_read_published on public.financial_checklist_sections;
create policy checklist_read_published on public.financial_checklist_sections
  for select to authenticated
  using (is_published or (public.current_user_role() = 'admin'::public.user_role));

drop policy if exists checklist_manage_admin on public.financial_checklist_sections;
create policy checklist_manage_admin on public.financial_checklist_sections
  for all to authenticated
  using (public.current_user_role() = 'admin'::public.user_role)
  with check (public.current_user_role() = 'admin'::public.user_role);

-- client_financial_responses
drop policy if exists responses_read_authorized on public.client_financial_responses;
create policy responses_read_authorized on public.client_financial_responses
  for select to authenticated
  using (public.can_access_client(client_id));

drop policy if exists responses_create_by_client on public.client_financial_responses;
create policy responses_create_by_client on public.client_financial_responses
  for insert to authenticated
  with check (
    status = any (array['draft'::public.response_status, 'submitted'::public.response_status])
    and exists (
      select 1 from public.client_profiles cp
      where cp.id = client_financial_responses.client_id
        and cp.user_id = (select auth.uid())
    )
  );

drop policy if exists responses_update_own_draft on public.client_financial_responses;
create policy responses_update_own_draft on public.client_financial_responses
  for update to authenticated
  using (
    status = 'draft'::public.response_status
    and exists (
      select 1 from public.client_profiles cp
      where cp.id = client_financial_responses.client_id
        and cp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.client_profiles cp
      where cp.id = client_financial_responses.client_id
        and cp.user_id = (select auth.uid())
    )
  );

drop policy if exists responses_delete_own_draft on public.client_financial_responses;
create policy responses_delete_own_draft on public.client_financial_responses
  for delete to authenticated
  using (
    status = 'draft'::public.response_status
    and exists (
      select 1 from public.client_profiles cp
      where cp.id = client_financial_responses.client_id
        and cp.user_id = (select auth.uid())
    )
  );

-- submission_records
drop policy if exists submissions_read_authorized on public.submission_records;
create policy submissions_read_authorized on public.submission_records
  for select to authenticated
  using (public.can_access_client(client_id));

-- activity_logs
drop policy if exists activity_read_authorized on public.activity_logs;
create policy activity_read_authorized on public.activity_logs
  for select to authenticated
  using ((actor_id = (select auth.uid())) or ((client_id is not null) and public.can_access_client(client_id)));

drop policy if exists activity_create_by_authorized_actor on public.activity_logs;
create policy activity_create_by_authorized_actor on public.activity_logs
  for insert to authenticated
  with check ((actor_id = (select auth.uid())) and ((client_id is null) or public.can_access_client(client_id)));

-- Refresh PostgREST schema cache
notify pgrst, 'reload schema';
