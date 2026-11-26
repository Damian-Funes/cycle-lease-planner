import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useSmartcycleAtivo } from "@/config/features";
import { useAuth } from "@/hooks/useAuth";

import { Loader2 } from "lucide-react";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import AvisoAtividadesVencidas from "@/components/atividade/AvisoAtividadesVencidas";
import RequireRole from "@/components/RequireRole";
import GlobalShortcuts from "@/components/GlobalShortcuts";
import ChunkErrorBoundary from "@/components/ChunkErrorBoundary";
const Auth = lazy(() => import("./pages/Auth"));
import Pendente from "./pages/Pendente";
import Home from "./pages/Home";
import Index from "./pages/Index";
import Catalogo from "./pages/Catalogo";
import Clientes from "./pages/Clientes";
import Organizacoes from "./pages/Organizacoes";
import OrganizacaoDetalhe from "./pages/OrganizacaoDetalhe";
import Pessoas from "./pages/Pessoas";
const Dossies = lazy(() => import("./pages/Dossies"));
const DossieDetalhe = lazy(() => import("./pages/DossieDetalhe"));
import Dossie from "./pages/Dossie";
import Crm from "./pages/Crm";
const DealDetalhe = lazy(() => import("./pages/DealDetalhe"));
const Atividades = lazy(() => import("./pages/Atividades"));
const Relatorios = lazy(() => import("./pages/Relatorios"));
const JuliaMotivosPerda = lazy(() => import("./pages/JuliaMotivosPerda"));
import Orcamento from "./pages/Orcamento";
import Reforma from "./pages/Reforma";
import Frete from "./pages/Frete";
import ReformaCatalogo from "./pages/ReformaCatalogo";
import Tipicos from "./pages/Tipicos";
import NotFound from "./pages/NotFound";
import AtivarNotificacoes from "./pages/AtivarNotificacoes";
const Leads = lazy(() => import("./pages/Leads"));
const Visualizador = lazy(() => import("./pages/Visualizador"));
const VisualizadorDetalhe = lazy(() => import("./pages/VisualizadorDetalhe"));

const Layouts = lazy(() => import("./pages/Layouts"));
const LayoutEditor = lazy(() => import("./pages/LayoutEditor"));
const Rotas = lazy(() => import("./pages/Rotas"));
const RotaEditor = lazy(() => import("./pages/RotaEditor"));
const RotasAprovacoes = lazy(() => import('./pages/RotasAprovacoes'));
const ViagemHoje = lazy(() => import('./pages/ViagemHoje'));
const ViagemAcompanhar = lazy(() => import('./pages/ViagemAcompanhar'));
const ViagensAndamento = lazy(() => import('./pages/ViagensAndamento'));
const AdminUsuarios = lazy(() => import("./pages/AdminUsuarios"));
const AdminPipelines = lazy(() => import("./pages/AdminPipelines"));
const ConfiguracoesIntegracoes = lazy(() => import("./pages/ConfiguracoesIntegracoes"));
const ConfiguracoesMontagem = lazy(() => import("./pages/ConfiguracoesMontagem"));
const ConfiguracoesFormasPagamento = lazy(() => import("./pages/ConfiguracoesFormasPagamento"));
const ConfiguracoesNotificacoes = lazy(() => import("./pages/ConfiguracoesNotificacoes"));
const Comissoes = lazy(() => import("./pages/Comissoes"));
const Multinacionais = lazy(() => import("./pages/Multinacionais"));
const Diagnostico = lazy(() => import("./pages/Diagnostico"));
const ConfiguracoesViagens = lazy(() => import("./pages/ConfiguracoesViagens"));
const ConfiguracoesWhatsapp = lazy(() => import("./pages/ConfiguracoesWhatsapp"));
const ConfiguracoesCapacidade = lazy(() => import("./pages/ConfiguracoesCapacidade"));

const queryClient = new QueryClient();

// SmartCycle desativado: /smartcycle → /orcamento (preserva apenas propostas=1)
const SmartcycleRedirect = () => {
  const { search } = useLocation();
  const abrirPropostas = new URLSearchParams(search).get("propostas") === "1";
  return <Navigate replace to={abrirPropostas ? "/orcamento?propostas=1" : "/orcamento"} />;
};

// SmartCycle: só admin abre a calculadora; os demais seguem redirecionados.
const SmartcycleRoute = () => {
  const { loading } = useAuth();
  const ativo = useSmartcycleAtivo();
  if (loading) return <RouteLoader />;
  return ativo ? <Index /> : <SmartcycleRedirect />;
};

const RouteLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
    <Loader2 className="w-6 h-6 animate-spin text-primary" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <GlobalShortcuts />
          <AvisoAtividadesVencidas />
          <ChunkErrorBoundary>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route path="/pendente" element={<Pendente />} />
              <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/smartcycle" element={<ProtectedRoute><SmartcycleRoute /></ProtectedRoute>} />
              <Route path="/orcamento" element={<ProtectedRoute><Orcamento /></ProtectedRoute>} />
              <Route path="/frete" element={<ProtectedRoute><Frete /></ProtectedRoute>} />
              <Route path="/diagnostico" element={<ProtectedRoute><Diagnostico /></ProtectedRoute>} />
              <Route path="/configuracoes/whatsapp" element={<ProtectedRoute><RequireRole roles={["admin"]} mensagem="Esta página requer perfil de administrador."><ConfiguracoesWhatsapp /></RequireRole></ProtectedRoute>} />
              <Route path="/configuracoes/viagens" element={<ProtectedRoute><RequireRole roles={["admin"]} mensagem="Esta página requer perfil de administrador."><ConfiguracoesViagens /></RequireRole></ProtectedRoute>} />
              <Route path="/configuracoes/capacidade" element={<ProtectedRoute><RequireRole roles={["admin"]}><ConfiguracoesCapacidade /></RequireRole></ProtectedRoute>} />
              <Route path="/catalogo" element={<ProtectedRoute><Catalogo /></ProtectedRoute>} />
              <Route path="/clientes" element={<ProtectedRoute><Clientes /></ProtectedRoute>} />
              <Route path="/organizacoes" element={<ProtectedRoute><Organizacoes /></ProtectedRoute>} />
              <Route path="/organizacoes/:id" element={<ProtectedRoute><OrganizacaoDetalhe /></ProtectedRoute>} />
              <Route path="/dossies" element={<ProtectedRoute><Dossies /></ProtectedRoute>} />
              <Route path="/dossie/:id" element={<ProtectedRoute><DossieDetalhe /></ProtectedRoute>} />
              <Route path="/pessoas" element={<ProtectedRoute><Pessoas /></ProtectedRoute>} />
              <Route path="/dossie/:clienteId" element={<ProtectedRoute><Dossie /></ProtectedRoute>} />
              <Route path="/crm" element={<ProtectedRoute><Crm /></ProtectedRoute>} />
              <Route path="/crm/deal/:id" element={<ProtectedRoute><DealDetalhe /></ProtectedRoute>} />
              <Route path="/atividades" element={<ProtectedRoute><Atividades /></ProtectedRoute>} />
              <Route path="/multinacionais" element={<ProtectedRoute><RequireRole roles={["admin", "gerente_comercial"]}><Multinacionais /></RequireRole></ProtectedRoute>} />
              <Route path="/comissoes" element={<ProtectedRoute><RequireRole roles={["admin", "gerente_comercial", "comercial", "rtv"]}><Comissoes /></RequireRole></ProtectedRoute>} />
              <Route path="/relatorios" element={<ProtectedRoute><Relatorios /></ProtectedRoute>} />
              <Route path="/julia/motivos-perda" element={<ProtectedRoute><JuliaMotivosPerda /></ProtectedRoute>} />
              <Route path="/layouts" element={<ProtectedRoute><Layouts /></ProtectedRoute>} />
              <Route path="/layouts/:id" element={<ProtectedRoute><LayoutEditor /></ProtectedRoute>} />
              <Route path="/rotas" element={<ProtectedRoute><Rotas /></ProtectedRoute>} />
              <Route path="/viagens/andamento" element={<ProtectedRoute><RequireRole roles={["admin"]}><ViagensAndamento /></RequireRole></ProtectedRoute>} />
              <Route path="/viagens/:id/hoje" element={<ProtectedRoute><ViagemHoje /></ProtectedRoute>} />
              <Route path="/viagens/:id/acompanhar" element={<ProtectedRoute><ViagemAcompanhar /></ProtectedRoute>} />
              <Route path="/rotas/aprovacoes" element={<ProtectedRoute><RequireRole roles={["admin"]}><RotasAprovacoes /></RequireRole></ProtectedRoute>} />
              <Route path="/rotas/:id" element={<ProtectedRoute><RotaEditor /></ProtectedRoute>} />
              <Route path="/reforma" element={<ProtectedRoute><Reforma /></ProtectedRoute>} />
              <Route path="/tipicos" element={<ProtectedRoute><Tipicos /></ProtectedRoute>} />
              <Route path="/visualizador" element={<ProtectedRoute><Visualizador /></ProtectedRoute>} />
              <Route path="/visualizador/:equipamentoId" element={<ProtectedRoute><VisualizadorDetalhe /></ProtectedRoute>} />
              <Route path="/leads" element={<ProtectedRoute><Leads /></ProtectedRoute>} />
              <Route path="/reforma/catalogo" element={<ProtectedRoute><RequireRole roles={["admin"]}><ReformaCatalogo /></RequireRole></ProtectedRoute>} />
              <Route path="/admin/usuarios" element={<ProtectedRoute><RequireRole roles={["admin"]} mensagem="Esta página requer perfil de administrador."><AdminUsuarios /></RequireRole></ProtectedRoute>} />
              <Route path="/admin/pipelines" element={<ProtectedRoute><RequireRole roles={["admin"]} mensagem="Esta página requer perfil de administrador."><AdminPipelines /></RequireRole></ProtectedRoute>} />
              <Route path="/configuracoes/integracoes" element={<ProtectedRoute><ConfiguracoesIntegracoes /></ProtectedRoute>} />
              <Route path="/configuracoes/montagem" element={<ProtectedRoute><RequireRole roles={["admin"]} mensagem="Esta página requer perfil de administrador."><ConfiguracoesMontagem /></RequireRole></ProtectedRoute>} />
              <Route path="/configuracoes/formas-pagamento" element={<ProtectedRoute><RequireRole roles={["admin"]} mensagem="Esta página requer perfil de administrador."><ConfiguracoesFormasPagamento /></RequireRole></ProtectedRoute>} />
              <Route path="/configuracoes/notificacoes" element={<ProtectedRoute><ConfiguracoesNotificacoes /></ProtectedRoute>} />
              <Route path="/notificacoes/ativar" element={<ProtectedRoute><AtivarNotificacoes /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </ChunkErrorBoundary>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
