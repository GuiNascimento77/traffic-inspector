import { createContext, useContext, useState, type ReactNode } from "react";
import { useWorkspace, useSaveWorkspace } from "../../hooks/use-workspace";
import { demoState } from "../../../shared/traffic/demo";
import type { State, Project, ImportRecord, Audit } from "../../../shared/traffic/types";
interface Workspace {
  state: State;
  local: State;
  project: Project;
  record?: ImportRecord;
  audit?: Audit;
  isDemo: boolean;
  busy: boolean;
  select: (id: string) => void;
  selected: string;
  persist: (state: State) => Promise<void>;
  notify: (s: string) => void;
}
const Context = createContext<Workspace | null>(null);
export const useTraffic = () => {
  const c = useContext(Context);
  if (!c) throw new Error("Workspace indisponível");
  return c;
};
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const query = useWorkspace(),
    save = useSaveWorkspace();
  const [selected, setSelected] = useState(() => {
    try { return sessionStorage.getItem('traffic-selected') || 'demo'; }
    catch { return 'demo'; }
  }),
    [toast, notify] = useState("");
  function select(id: string) {
    setSelected(id);
    try { sessionStorage.setItem('traffic-selected', id); } catch { /* Selection still works in memory. */ }
  }
  if (query.isLoading)
    return (
      <div className="boot">
        <span className="loader" />
        Abrindo seu espaço local…
      </div>
    );
  if (query.isError || !query.data)
    return (
      <div className="boot">
        <h1>Não foi possível abrir o armazenamento</h1>
        <p>
          O navegador pode ter bloqueado o IndexedDB. Permita armazenamento neste site e tente
          novamente. Não houve envio de dados.
        </p>
        <button onClick={() => query.refetch()}>Tentar novamente</button>
      </div>
    );
  const local = query.data;
  const project = local.projects.find((p) => p.id === selected) ?? demoState.projects[0];
  const isDemo = project.id === "demo",
    state = isDemo ? demoState : local;
  const record = [...state.imports].reverse().find((i) => i.projectId === project.id);
  const audit = [...state.audits].reverse().find((a) => a.projectId === project.id);
  async function persist(next: State) {
    try {
      await save.mutateAsync(next);
    } catch {
      throw new Error(
        "Não foi possível salvar no navegador. Verifique o espaço disponível e as permissões de armazenamento.",
      );
    }
  }
  return (
    <Context.Provider
      value={{
        state,
        local,
        project,
        record,
        audit,
        isDemo,
        selected,
        select,
        busy: save.isPending,
        persist,
        notify,
      }}
    >
      {children}
      {toast && (
        <output className="toast">
          {toast}
          <button aria-label="Fechar aviso" onClick={() => notify("")}>
            ×
          </button>
        </output>
      )}
    </Context.Provider>
  );
}
