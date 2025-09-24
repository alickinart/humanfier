-- Documents table
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  original_text text not null,
  processed_text text not null,
  style text check (style in ('minimal','neutral','conversational','creative')) not null,
  language text check (language in ('ru','en')) not null default 'ru',
  theme text check (theme in ('light','dark','color','reader')) not null default 'light',
  meta jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- History table
create table if not exists public.history (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  diff text not null,
  created_at timestamptz not null default now()
);

-- Trigger for updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

drop trigger if exists trg_documents_updated_at on public.documents;
create trigger trg_documents_updated_at
before update on public.documents
for each row execute procedure public.set_updated_at();

-- RLS
alter table public.documents enable row level security;
alter table public.history enable row level security;

drop policy if exists documents_owner_select on public.documents;
create policy documents_owner_select
on public.documents for select
using (auth.uid() = user_id);

drop policy if exists documents_owner_insert on public.documents;
create policy documents_owner_insert
on public.documents for insert
with check (auth.uid() = user_id);

drop policy if exists documents_owner_update on public.documents;
create policy documents_owner_update
on public.documents for update
using (auth.uid() = user_id);

drop policy if exists documents_owner_delete on public.documents;
create policy documents_owner_delete
on public.documents for delete
using (auth.uid() = user_id);

drop policy if exists history_owner_select on public.history;
create policy history_owner_select
on public.history for select
using (auth.uid() = user_id);

drop policy if exists history_owner_insert on public.history;
create policy history_owner_insert
on public.history for insert
with check (auth.uid() = user_id);


