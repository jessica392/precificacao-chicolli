<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Arquitetura do app

- Dados lidos e gravados direto do navegador com o cliente do Lovable Cloud; o acesso é garantido pelo RLS (função `public.is_allowed()`), não por código do app. Por quê: clínica única, sem lógica privilegiada no servidor.
- Tudo que exige login fica em `src/routes/_authenticated/` (`ssr: false`); o portão em `route.tsx` também confere `is_allowed()` e desloga quem não está liberado. Por quê: a checagem é no login, não no cadastro.
- Uma única consulta (`appDataQuery` em `src/lib/data.ts`) carrega todas as tabelas; gravações passam por `useDb()` (atualiza a tela na hora e salva sozinho). Por quê: tudo precisa recalcular na hora.
- Fórmulas ficam só em `src/lib/pricing.ts` (funções puras, testadas em `src/test/pricing.test.ts`); telas não repetem cálculo. Formatação pt-BR só em `src/lib/format.ts`.
