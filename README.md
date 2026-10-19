# Traffic Inspector

Auditor de campanhas pagas com **regras explicáveis e processamento local**. Um projeto prático de programação para transformar CSVs de anúncios em uma lista de investigações, sem alterar orçamento ou depender de IA.

## O que funciona

- Projetos de leads ou e-commerce, moeda e metas configuráveis.
- CSV com reconhecimento/mapeamento de colunas, formatos brasileiro/internacional e validação.
- CTR, CPC, CPM, taxa de conversão, CPA e ROAS, com tratamento de dados ausentes.
- Cinco regras: gasto sem conversão, CPA alto, CTR baixo, ROAS baixo e qualidade dos dados.
- Evidências, prioridades, filtros, status e notas de investigação.
- Histórico de auditorias com snapshot dos critérios.
- Exportação CSV segura, relatório imprimível, backup e restauração JSON.
- Demonstração sintética, layout responsivo e armazenamento IndexedDB.

> Não é um otimizador automático de anúncios. Nenhum achado é uma ordem de pausa. Metas iniciais são exemplos, não benchmarks. ROAS não é lucro.

## Executar

Requisitos: **Bun 1.4.2** e navegador moderno com IndexedDB. Em Linux, o template de otimização usa bibliotecas do sistema; arquivos de imagem são processados por Sharp. Não precisa de credenciais de anúncios nem de banco para as funcionalidades locais.

```bash
git clone https://github.com/GuiNascimento77/traffic-inspector.git
cd traffic-inspector
bun install --frozen-lockfile
bun run dev
```

Abra `http://localhost:4200`. Portas vêm de `__ports.cjs` e `.runable/ports.json`: não passe outra porta ao servidor. Se ocupada, pare o processo responsável antes de reiniciar.

O modo demonstração abre no primeiro acesso. Para seus dados: **Projetos → criar → revisar metas → Importações → novo CSV**. Baixe o exemplo em `packages/web/public/examples/campaigns-demo.csv` e use formato brasileiro. Escolha explicitamente o período; cada importação representa um período único.

## Verificar

```bash
bun run test             # testes de domínio
bun run lint             # convenções + análise estática
bun run typecheck:web    # TypeScript da versão web
bun run build:web        # TypeScript + build Vite
bunx playwright install chromium
bun run test:e2e         # inicia servidor se necessário
```

Em Linux/CI, use `bunx playwright install --with-deps chromium`. Para Chrome já instalado, pode definir `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome`. Cada E2E usa um contexto isolado com dados sintéticos. Testes em TypeScript são a suíte mantida para CI; o script Python em `tests/e2e/traffic.py` é uma verificação auxiliar do ambiente de desenvolvimento.

O workflow [Qualidade](.github/workflows/ci.yml) verifica testes, lint, typecheck, build e E2E em pushes e pull requests. Build geral (`bun run build`) preserva o contrato do template; mobile/desktop existem no monorepo, mas **não são produtos implementados nesta versão**.

## Arquitetura

React + TypeScript + Vite + Tailwind, Bun/Hono/oRPC no template gerenciado, Papa Parse, Zod, IndexedDB (`idb`) e TanStack Query. O motor é separado da UI em `packages/web/src/shared/traffic`. Hono serve a infraestrutura, mas campanhas não são enviadas à API e não usam Turso nesta versão.

Telas secundárias carregam sob demanda; o runtime da plataforma fica em um chunk separado. Isso removeu o aviso de chunk acima de 500 kB do build verificado, sem prometer que todo o download total diminuiu.

## Documentação

- [Formato CSV](docs/csv-format.md)
- [Fórmulas e regras](docs/audit-rules.md)
- [Arquitetura e contribuição](docs/architecture.md)
- [Privacidade](docs/privacy.md)
- [Checklist de publicação](docs/publishing.md)
- [Contribuir](CONTRIBUTING.md) · [Segurança](SECURITY.md) · [Changelog](CHANGELOG.md)

## Limitações

Sem login, sincronização, integrações Google/Meta, análise de termos, tráfego orgânico ou atribuição multicanal. Backup não é criptografado; não compartilhe dados de clientes em issues. Limpar o navegador ou mudar de origem/dispositivo pode perder o acesso aos dados. O template contém analytics de uso da plataforma: processamento local de campanhas não significa ausência total de rede.

## Licença

MIT para as contribuições deste projeto, conforme [LICENSE](LICENSE). Dependências e componentes do template continuam sujeitos às próprias licenças e termos. Projeto desenvolvido por Guilherme Nascimento com apoio de IA, com cálculos e fluxos cobertos por testes; isso não substitui auditoria independente de segurança ou revisão de negócio.
