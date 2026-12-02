-- Execute somente se a API do Supabase indicar erro de privilégios.
-- GRANTs dão permissões de tabela; RLS continua restringindo as linhas.
grant usage on schema public to anon, authenticated;
grant select on public.categorias, public.iniciativas, public.acoes to anon, authenticated;
grant insert, update, delete on public.categorias, public.iniciativas, public.acoes to authenticated;
grant usage, select on all sequences in schema public to authenticated;
