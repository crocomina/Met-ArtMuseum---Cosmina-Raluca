-- Create table
create table if not exists data (
  id bigserial primary key,
  data jsonb not null
);

-- Enable Row Level Security
alter table data enable row level security;

-- Public read policy
create policy "Public can read data"
  on data
  for select
  to anon
  using (true);

-- Authenticated users can modify
create policy "Authenticated can insert"
  on data
  for insert
  to authenticated
  with check (true);

create policy "Authenticated can update"
  on data
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated can delete"
  on data
  for delete
  to authenticated
  using (true);
