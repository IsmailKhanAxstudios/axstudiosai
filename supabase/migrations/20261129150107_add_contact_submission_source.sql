alter table public.contact_submissions
  add column source text not null default 'axstudios',
  add constraint contact_submissions_source_check check (source in ('axstudios', 'domiumpro'));
