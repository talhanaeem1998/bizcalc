-- DealScout Supabase Schema
-- Run this in the Supabase SQL Editor after creating your project

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users profile table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  plan text default 'free' check (plan in ('free', 'pro')),
  stripe_customer_id text,
  analyses_this_month integer default 0,
  analyses_reset_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Saved deals
create table public.deals (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null default 'Untitled Deal',
  financials jsonb not null default '{}',
  deal_inputs jsonb not null default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.deals enable row level security;

-- Profiles: users can only read/update their own profile
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Deals: users can only CRUD their own deals
create policy "Users can view own deals"
  on public.deals for select
  using (auth.uid() = user_id);

create policy "Users can insert own deals"
  on public.deals for insert
  with check (auth.uid() = user_id);

create policy "Users can update own deals"
  on public.deals for update
  using (auth.uid() = user_id);

create policy "Users can delete own deals"
  on public.deals for delete
  using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Index for faster deal lookups
create index deals_user_id_idx on public.deals(user_id);
create index deals_updated_at_idx on public.deals(updated_at desc);
