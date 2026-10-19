# Arquitetura

## Fluxo

CSV → Papa Parse → mapeamento/normalização → validação → campanhas → métricas/regras → auditoria versionada → IndexedDB → UI/exportação.

- `packages/web/src/shared/traffic`: tipos, schemas, CSV, indicadores, motor, demo e exportação. Funções independentes da UI, testadas com Bun.
- `src/web/lib/storage.ts`: IndexedDB, versão 1, store `workspace`, estado validado antes de gravação. A transação grava um snapshot completo; adequado ao uso individual inicial, não a colaboração. Evolução para stores separadas/paginação é futura.
- `src/web/hooks/use-workspace.ts`: React Query para operações locais; não chama API. Sucesso atualiza cache apenas após gravação concluída.
- `src/web/components/traffic/workspace.tsx`: contexto, projeto selecionado e toast. Seleção na sessão; dados persistentes em IndexedDB.
- `src/web/pages`: páginas carregadas sob demanda por React.lazy/Suspense.
- `src/api`: infraestrutura Hono/oRPC do template, sem endpoint que receba campanhas.
- `tests/traffic.test.ts`: domínio. `tests/e2e/traffic.spec.ts`: fluxo local e responsividade, com contexto limpo por teste.

## Modelo

State versão 1 contém projetos, importações e auditorias. Projeto define objetivo/moeda/metas; importação guarda período, plataforma, fingerprint e campanhas; auditoria guarda snapshot de metas, versão do motor, achados, notas e status. Restore remapeia IDs e acrescenta projetos, sem sobrescrever.

## Evolução e limites

Gravação de snapshots tem custo crescente com o histórico; não há sincronização entre abas nem controle de concorrência multiusuário. Faça backup antes de migrar ou limpar dados. Limite de arquivo não garante quota disponível no navegador.

Não modificar arquivos `__` ou plugins gerenciados. Ativos web ficam em `packages/web/public`. Segredos apenas no `.env` da raiz, ignorado pelo Git; esta versão local não necessita deles. Mobile/desktop do template não foram customizados nem validados como produtos.

## Build

Páginas lazy e runtime da plataforma separado; tamanho total de dependências não é eliminado. Avalie performance em dispositivo real antes de adicionar libs. CI valida web, sem gerar instaladores mobile.
