# CSV de campanhas

Um relatório agregado em um único período; não misture moedas. Limites: 5 MB, 20.000 registros. Papa Parse suporta aspas, campos com delimitadores/quebras internas, BOM e CRLF. Colunas desconhecidas podem ser ignoradas; cada coluna só pode mapear um campo.

| Campo | Obrigatório | Regra |
|---|---|---|
| id | não | Identificador único; senão utiliza nome |
| campanha | sim | Nome não vazio |
| impressoes | sim | Inteiro não negativo |
| cliques | sim | Inteiro não negativo |
| gasto | sim | Número finito não negativo |
| conversoes | não | Número não negativo; fracionário permitido |
| receita | não | Receita atribuída não negativa |

```csv
id;campanha;impressoes;cliques;gasto;conversoes;receita
1;Pesquisa - Marca;10000;200;500,00;10;2000,00
2;Display - Prospeccao;20000;60;700,00;0;0,00
```

Formato brasileiro: `1.234,56`; internacional: `1,234.56`. Selecione corretamente na importação. Células opcionais vazias permanecem `null`, não zero. Conversões maiores que cliques e cliques maiores que impressões geram avisos; não provam fraude nem erro por si só.

IDs/nomes duplicados dentro do arquivo bloqueiam confirmação: agregue na origem ou inclua IDs distintos. Não agregamos linhas silenciosamente. Conteúdo normalizado, plataforma e período formam SHA-256 para bloquear reimportações equivalentes no projeto. Não somamos importações entre si. Erros citam registro e estimativa de linha inicial; campos multilinha podem deslocar a numeração física, então confira o registro indicado.
