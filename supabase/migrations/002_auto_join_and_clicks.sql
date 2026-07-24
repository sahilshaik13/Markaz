-- Auto-join: no approval queue. Promote pending memberships and clear the flag.
update communities set approval_required = false where approval_required is distinct from false;

update community_memberships
set status = 'joined'
where status = 'pending';

-- Click / engagement tracking (service role via BFF)
create table if not exists click_events (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete set null,
  event text not null,
  target_type text,
  target_id text,
  path text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_click_events_profile_created
  on click_events(profile_id, created_at desc);

create index if not exists idx_click_events_event_target
  on click_events(event, target_type, target_id);
