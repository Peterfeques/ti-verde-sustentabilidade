# TI-Verde — Tecnologia e Sustentabilidade

Projeto acadêmico sobre TI Verde e ODS 12 — Consumo e Produção Responsáveis.

## Arquivos principais
- `index.html`: site público.
- `style.css`: estilos do site e da área administrativa.
- `script.js`: carrega práticas locais e consulta iniciativas/ações ativas no Supabase.
- `dados.json`: conteúdo local de práticas e exemplos de contingência.
- `dashboard_ti_verde.html`: dashboard da pesquisa (dados de pesquisa incorporados ao arquivo).
- `admin.html` e `admin.js`: painel administrativo com login e CRUD.
- `dashboard.html`: página antiga de demonstração; mantida para referência.

## Integração Supabase
O site utiliza o SDK JavaScript do Supabase carregado via CDN/ESM. A URL do projeto e a chave **Publishable** estão no `script.js` e no `admin.js`. Publishable key é própria para uso no navegador quando as políticas RLS estão corretamente configuradas. Nunca coloque uma `sb_secret_` ou `service_role` nesses arquivos.

### Recursos administrativos
- Login por Supabase Auth.
- Criar, consultar, editar e desativar/reativar iniciativas.
- Criar, consultar, editar e desativar/reativar ações vinculadas a iniciativas.
- Desativação é lógica (`status = 'inativo'`); os registros são preservados.
- A autorização administrativa verifica o UID esperado e também depende das políticas RLS configuradas no banco.

### Antes de publicar
1. Confirme que as tabelas `categorias`, `iniciativas` e `acoes` existem.
2. Confirme as políticas RLS de leitura pública e administração já criadas no Supabase.
3. Confirme que o usuário administrador foi criado em Authentication → Users e que sua senha é conhecida somente por você.
4. No GitHub, envie os arquivos atualizados para o branch padrão `principal`.
5. Aguarde o GitHub Pages publicar e abra o site público e `admin.html`.
6. Teste login, criar, editar, desativar e reativar um registro. Depois verifique a alteração no Supabase.

### SQL de permissões (somente se a API retornar erro de privilégios)
No Supabase SQL Editor, execute:
```sql
grant usage on schema public to anon, authenticated;
grant select on public.categorias, public.iniciativas, public.acoes to anon, authenticated;
grant insert, update, delete on public.categorias, public.iniciativas, public.acoes to authenticated;
grant usage, select on all sequences in schema public to authenticated;
```
Esses `GRANT`s não substituem RLS: as policies continuam controlando quais linhas cada pessoa pode acessar.

## Limitações
- O dashboard da pesquisa mantém os dados de respostas incorporados no arquivo HTML; ele não é atualizado automaticamente por uma planilha.
- O projeto é um site estático, sem servidor próprio.
- As operações administrativas são protegidas pelo Supabase Auth e RLS; teste no site publicado antes de apresentar.
