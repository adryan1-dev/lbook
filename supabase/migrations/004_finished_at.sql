-- Data em que a Leitura foi terminada: ordena a aba Lido da primeira à última.

ALTER TABLE public.books
  ADD COLUMN IF NOT EXISTS finished_at DATE;
