ALTER TABLE public.articles
  ALTER COLUMN managed_by SET DEFAULT 'Admin ICI Cirebon';

UPDATE public.articles
SET managed_by = 'Admin ICI Cirebon'
WHERE managed_by IS NULL OR managed_by = 'Admin Nerazzurri Hub';
