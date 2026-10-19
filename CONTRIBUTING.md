# Contribuir

1. Abra uma issue descrevendo problema e resultado esperado, com dados sintéticos.
2. Faça fork e branch curta; mantenha TypeScript e stack do projeto.
3. Rode `bun install --frozen-lockfile`, `bun run test`, `bun run lint`, `bun run typecheck:web`, `bun run build:web` e `bun run test:e2e`.
4. Acrescente testes para mudanças em cálculos/regras/importação. Documente alterações de formato/versão.
5. Abra PR explicando alteração, verificações e limitações. Não inclua segredos ou dados reais.

Não alterar plumbing `__` do template, analytics obrigatório ou portas. Mudanças de persistência precisam de migração e teste de backup. Não acrescentar alterações automáticas de orçamento sem discutir escopo e segurança.

Contribuições próprias ao projeto são sob MIT; dependências mantêm termos originais. Discussões respeitosas e técnicas; nenhuma publicação de dados pessoais de terceiros.
