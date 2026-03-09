-- AGENTS
create table agents (
  id bigint primary key generated always as identity,
  name text not null,
  email text,
  current_lead_count int default 0,
  created_at timestamptz default now()
);

-- LEADS
create table leads (
  id bigint primary key generated always as identity,
  name text not null,
  phone text not null,
  email text,
  source text not null,
  location text,
  budget text,
  status text default 'New Lead',
  assigned_agent_id bigint references agents(id),
  assigned_agent_name text,
  last_activity timestamptz default now(),
  created_at timestamptz default now()
);

-- VISITS
create table visits (
  id bigint primary key generated always as identity,
  lead_id bigint references leads(id) on delete cascade,
  property text not null,
  visit_date date not null,
  visit_time text not null,
  outcome text default 'Pending',
  created_at timestamptz default now()
);

-- NOTES
create table notes (
  id bigint primary key generated always as identity,
  lead_id bigint references leads(id) on delete cascade,
  text text not null,
  created_at timestamptz default now()
);

-- SEED AGENTS
insert into agents (name, email, current_lead_count) values
  ('Priya Sharma', 'priya@gharpayy.com', 0),
  ('Rahul Verma', 'rahul@gharpayy.com', 0),
  ('Ananya Singh', 'ananya@gharpayy.com', 0);
