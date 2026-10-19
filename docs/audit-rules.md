# Motor 1.0.0

CTR = cliques / impressões × 100; CPC = gasto / cliques; CPM = gasto / impressões × 1000; taxa de conversão = conversões / cliques × 100; CPA = gasto / conversões; ROAS = receita atribuída / gasto.

Denominador zero ou dado ausente resulta em `null` (“—”), nunca Infinity. Totais usam somas, não médias de índices. Cobertura parcial impede CPA/taxa/ROAS globais completos; somas conhecidas são identificadas como parciais. Arredondamento é de apresentação, não do motor.

| Regra | Disparo | Alta prioridade |
|---|---|---|
| zero | conversões = 0 e gasto > limite | gasto ≥ 2× limite |
| cpa | CPA > meta e conversões ≥ mínimo | CPA ≥ 2× meta |
| ctr | CTR < limite e impressões ≥ mínimo | CTR ≤ metade do limite |
| roas | receita informada, gasto positivo ≥ mínimo, ROAS < meta | ROAS ≤ metade da meta |
| quality | aviso de consistência preservado na importação | nunca; prioridade baixa |

Outros desvios são médios. Essas prioridades são heurísticas de investigação, não confiança estatística ou promessa de resultado. Regras desativadas não executam. Metas precisam ser positivas/finitas, CTR até 100%, impressões inteiras; a UI impede salvar limites inválidos. Cada auditoria preserva configuração e versão; alterações não reescrevem histórico.

Exemplo verificável: 10.000 impressões, 200 cliques, gasto 500, 10 conversões e receita 2.000 → CTR 2%, CPC 2,50, CPM 50, taxa 5%, CPA 50, ROAS 4.

Nenhum achado altera campanhas. Confira rastreamento, atraso de conversão, janela de atribuição e margem. Ausência de achados não significa campanha otimizada.
