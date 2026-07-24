-- Bunny Stream video id on lessons (GUID from library 712357)
alter table lessons add column if not exists bunny_video_id text;
