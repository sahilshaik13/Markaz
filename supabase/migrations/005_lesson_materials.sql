-- Lesson materials (non-video files) stored as JSON refs to Supabase Storage
alter table lessons add column if not exists materials jsonb default '[]'::jsonb;
