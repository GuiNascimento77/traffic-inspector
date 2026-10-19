import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
const Dashboard = lazy(() => import("./pages/dashboard"));
const Projects = lazy(() => import("./pages/projects"));
const Imports = lazy(() => import("./pages/imports"));
const ImportWizard = lazy(() => import("./pages/import-wizard"));
const Audits = lazy(() => import("./pages/audits"));
const AuditDetail = lazy(() => import("./pages/audit-detail"));
const Settings = lazy(() => import("./pages/settings"));
const Guide = lazy(() => import("./pages/guide"));
import { WorkspaceProvider } from "./components/traffic/workspace";
import { Shell } from "./components/traffic/shell";
import { PrintReport } from "./components/traffic/report";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";

function App() {
  return (
    <Provider>
      <WorkspaceProvider>
        <Shell>
          <Suspense
            fallback={
              <output className="empty-small">
                <span className="loader" />
                Carregando tela…
              </output>
            }
          >
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/projects" component={Projects} />
              <Route path="/imports/new" component={ImportWizard} />
              <Route path="/imports" component={Imports} />
              <Route path="/audits/:id" component={AuditDetail} />
              <Route path="/audits" component={Audits} />
              <Route path="/settings" component={Settings} />
              <Route path="/guide" component={Guide} />
              <Route>
                <div className="empty">
                  <h1>Página não encontrada</h1>
                  <a href="/">Voltar ao painel</a>
                </div>
              </Route>
            </Switch>
          </Suspense>
          <Route path="/">
            <PrintReport />
          </Route>
        </Shell>
      </WorkspaceProvider>
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
