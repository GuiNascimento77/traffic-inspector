import { BookOpen, ShieldCheck, Calculator, ScanLine } from "lucide-react";
import { PageHeading } from "../components/traffic/common";
export default function Guide() {
  return (
    <>
      <PageHeading
        label="DOCUMENTAÇÃO / V1.0"
        title="Entenda o Inspector"
        description="A lógica é transparente. As limitações também."
      />
      <div className="guide-grid">
        <section className="panel padded">
          <BookOpen className="green" size={22} />
          <h2>Começando com seus dados</h2>
          <ol>
            <li>Crie um projeto e escolha objetivo, plataforma e moeda.</li>
            <li>Revise metas em Metas e regras: os valores iniciais são ilustrativos.</li>
            <li>Exporte campanhas agregadas em um único período para CSV.</li>
            <li>Selecione datas, formato numérico e associe as colunas.</li>
            <li>Confira a prévia, corrija erros e confirme para auditar.</li>
            <li>Abra os achados, investigue, registre notas e exporte um backup.</li>
          </ol>
          <p>
            Campos obrigatórios: campanha, impressões, cliques e gasto. ID opcional, recomendado
            para nomes repetidos. Conversões e receita atribuída são opcionais; vazio não equivale a
            zero.
          </p>
          <p>
            Arquivo até 5 MB e 20.000 registros. Aspas, BOM, vírgula e ponto e vírgula são
            suportados. Números negativos e duplicações ambíguas bloqueiam a importação.
          </p>
        </section>
        <section className="panel padded">
          <Calculator className="green" size={22} />
          <h2>Indicadores, sem caixa-preta</h2>
          <dl className="formula-list">
            <dt>CTR</dt>
            <dd>cliques ÷ impressões × 100</dd>
            <dt>CPC</dt>
            <dd>gasto ÷ cliques</dd>
            <dt>CPM</dt>
            <dd>gasto ÷ impressões × 1.000</dd>
            <dt>Taxa de conversão</dt>
            <dd>conversões ÷ cliques × 100</dd>
            <dt>CPA</dt>
            <dd>gasto ÷ conversões</dd>
            <dt>ROAS</dt>
            <dd>receita atribuída ÷ gasto</dd>
          </dl>
          <p>
            Zero no denominador e dados ausentes geram “—”. Os índices globais usam somas, nunca
            médias simples. Se faltarem conversões ou receita em alguma campanha, os índices globais
            correspondentes são não calculáveis; a cobertura é exibida.
          </p>
        </section>
        <section className="panel padded">
          <ScanLine className="green" size={22} />
          <h2>Como interpretar os sinais</h2>
          <p>
            As cinco regras comparam métricas com limites configuráveis. CPA exige conversões
            mínimas; CTR exige impressões mínimas; ROAS exige gasto mínimo e receita informada.
            Gasto sem conversão exige zero explícito.
          </p>
          <p>
            Acima significa &gt;; abaixo significa &lt;; mínimos usam ≥. Prioridade alta: gasto sem
            conversão ou CPA pelo menos 2× o limite, ou CTR/ROAS até metade da meta. Outros desvios
            são médios. Avisos de qualidade são baixos.
          </p>
          <p>
            Se uma regra estiver desativada, ela não executa. Limites inválidos não podem ser
            salvos. Cada execução registra metas, versão do motor e evidências.
          </p>
          <p>
            Resultado sem achados não prova que uma campanha está otimizada. Conversão pode
            representar lead, não venda; ROAS não é lucro. Atraso de conversão e atribuição alteram
            a leitura.
          </p>
        </section>
        <section className="panel padded">
          <ShieldCheck className="green" size={22} />
          <h2>Privacidade e armazenamento</h2>
          <p>
            Campanhas, notas e arquivos são processados no navegador e guardados em IndexedDB. A
            aplicação não envia esse conteúdo à API, não registra campanhas em URLs nem dispara
            eventos com esses dados.
          </p>
          <p>
            O template inclui analytics de uso da plataforma e a hospedagem pode gerar tráfego de
            rede. Isso não equivale a sincronização de campanhas. Não prometemos criptografia em
            repouso ou separação entre pessoas no mesmo perfil do navegador.
          </p>
          <p>
            Exportar backup é essencial. Limpar armazenamento, trocar de origem ou dispositivo pode
            tornar os dados inacessíveis. O backup JSON contém dados privados. Restaure-o para criar
            projetos adicionais.
          </p>
          <p>
            Sem conexão com contas de anúncios, alteração de orçamento, colaboração ou login nesta
            versão.
          </p>
        </section>
      </div>
    </>
  );
}
