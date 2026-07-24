-- Lesson media fields used by CMS lesson builder
alter table lessons add column if not exists type text default 'Video';
alter table lessons add column if not exists youtube text default '';
alter table lessons add column if not exists test_id text;
