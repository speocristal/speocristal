alter table public.rapoarte_tura
  add column if not exists drive_url text;

comment on column public.rapoarte_tura.drive_url is
  'Link public către folder Google Drive (poze tură).';
