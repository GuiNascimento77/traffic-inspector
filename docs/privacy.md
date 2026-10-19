# Privacidade e limites de segurança

Campanhas/CSVs/notas são processados no navegador e salvos em IndexedDB, sem upload à API do produto. Metas e backups são locais. Nomes de campanhas/notas não são incluídos em URLs nem em eventos personalizados da aplicação.

O template preserva analytics obrigatório e runtime da plataforma. Hospedagem, scripts de analytics e navegação podem gerar rede e metadados de uso. Não afirmamos que a aplicação é offline completa nem que não existe telemetria. O E2E procura strings sintéticas privadas nas URLs/corpos observados; não substitui auditoria independente, monitoramento de todos os caminhos ou análise dos serviços terceiros.

Sem login, criptografia em repouso ou isolamento entre pessoas no mesmo perfil de navegador. Navegadores/extensões, acesso ao perfil e falhas XSS podem expor dados. Use um dispositivo confiável. Backups JSON contêm campanhas e notas: proteja-os; limpar dados do navegador, mudar origem/domínio ou dispositivo pode perder histórico.

Exportação CSV utiliza escapeFormulae para reduzir injeção de fórmulas em planilhas. React apresenta texto sem HTML bruto. Zod valida backups antes de gravação; restores acrescentam projetos com IDs novos. Isso é defesa básica, não certificação de segurança/LGPD. O usuário deve ter autorização para tratar seus dados.

O repositório público inclui apenas dados sintéticos e exemplos. Não envie `.env`, dados de clientes, tokens, backups reais ou traces com informações privadas a issues/PRs.
