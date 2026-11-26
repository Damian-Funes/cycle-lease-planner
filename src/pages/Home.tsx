import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { FileText, Receipt, FolderOpen, Package, LayoutGrid, Wrench, Users, KanbanSquare, Building2, User, CheckSquare, BarChart3, Library, Box, Inbox, Truck, Route, AlertTriangle, FileSearch, Phone } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { useAtividadesBadge } from "@/hooks/useAtividadesBadge";
import { useOrganizacoesIncompletas } from "@/hooks/useOrganizacoesIncompletas";
import CrmWidgets from "@/components/CrmWidgets";
import { useComissao } from "@/components/ComissaoCard";
import { resumoComissao } from "@/lib/comissao";
import ProximaReuniaoWidget from "@/components/ProximaReuniaoWidget";
import { useSmartcycleAtivo } from "@/config/features";
import { useRotasAlertas } from '@/hooks/useRotasAlertas';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { viagensEmAndamento } from '@/lib/viagemDados';
import { hojeRota, paradaInformada } from '@/lib/rotasFluxo';
import { BellRing, Coins } from "lucide-react";
import { useMinhasInscricoes } from "@/pages/AtivarNotificacoes";

const montarCards = (SMARTCYCLE_ATIVO: boolean) => [
  {
    title: "Diagnóstico Técnico",
    desc: "Calcule a capacidade e o modelo ideal",
    icon: BarChart3,
    to: "/diagnostico",
    color: "bg-secondary text-secondary-foreground",
  },
  {
    title: "Atividades",
    desc: "Sua inbox de tarefas e follow-ups",
    icon: CheckSquare,
    to: "/atividades?visao=calendario",
    color: "bg-orange-500/10 text-orange-600",
    badgeKey: "atividades",
  },
  {
    title: "CRM",
    desc: "Pipeline comercial e oportunidades",
    icon: KanbanSquare,
    to: "/crm",
    color: "bg-emerald-500/10 text-emerald-600",
  },
  {
    title: "Rotas Comerciais",
    desc: "Planejamento de visitas com mapa e otimização",
    icon: Route,
    to: "/rotas",
    color: "bg-lime-500/10 text-lime-700",
  },
  {
    title: "Layouts",
    desc: "Vista em planta dos projetos",
    icon: LayoutGrid,
    to: "/layouts",
    color: "bg-teal-500/10 text-teal-600",
  },
  {
    title: "Visualizador 3D",
    desc: "Apresentação de equipamentos em 3D",
    icon: Box,
    to: "/visualizador",
    color: "bg-slate-500/10 text-slate-700",
  },
  {
    title: "Organizações",
    desc: "Empresas e contatos (CRM)",
    icon: Building2,
    to: "/organizacoes",
    color: "bg-cyan-500/10 text-cyan-600",
  },
  {
    title: "Pessoas",
    desc: "Contatos individuais",
    icon: User,
    to: "/pessoas",
    color: "bg-sky-500/10 text-sky-600",
  },
  {
    title: "Reforma",
    desc: "Projetos de reforma e adequação",
    icon: Wrench,
    to: "/reforma",
    color: "bg-rose-500/10 text-rose-600",
  },
  {
    title: "Novo Orçamento",
    desc: "Venda direta de equipamentos",
    icon: Receipt,
    to: "/orcamento?novo=1",
    color: "bg-amber-500/10 text-amber-600",
  },
  {
    title: "Propostas",
    desc: SMARTCYCLE_ATIVO ? "Ver aluguéis e orçamentos salvos" : "Ver orçamentos salvos",
    icon: FolderOpen,
    to: SMARTCYCLE_ATIVO ? "/smartcycle?propostas=1" : "/orcamento?propostas=1",
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    title: "Biblioteca de Típicos",
    desc: "Templates pré-configurados de orçamentos e aluguéis",
    icon: Library,
    to: "/tipicos",
    color: "bg-indigo-500/10 text-indigo-600",
  },
  {
    title: "Catálogo",
    desc: "Equipamentos e preços",
    icon: Package,
    to: "/catalogo",
    color: "bg-purple-500/10 text-purple-600",
  },
  {
    title: "Calculadora de Frete",
    desc: "Rotas, pedágio e combustível (Rotas Brasil)",
    icon: Truck,
    to: "/frete",
    color: "bg-orange-500/10 text-orange-600",
  },
  {
    title: "Leads",
    desc: "Leads do site (RD Station)",
    icon: Inbox,
    to: "/leads",
    color: "bg-pink-500/10 text-pink-600",
  },
  {
    title: "Relatórios",
    desc: "Forecast, pipeline health e performance",
    icon: BarChart3,
    to: "/relatorios",
    color: "bg-violet-500/10 text-violet-600",
  },
  {
    title: "Motivos de perda (Júlia)",
    desc: "Ligações concluídas",
    icon: Phone,
    to: "/julia/motivos-perda",
    color: "bg-secondary text-secondary-foreground",
  },
  {
    title: "Nova Proposta de Aluguel",
    desc: "Calculadora SmartCycle · Contrato 10 anos",
    icon: FileText,
    to: "/smartcycle?novo=1",
    color: "bg-primary/10 text-primary",
  },

];


export default function Home() {
  const SMARTCYCLE_ATIVO = useSmartcycleAtivo();
  const allCards = montarCards(SMARTCYCLE_ATIVO);
  const cards = SMARTCYCLE_ATIVO ? allCards : allCards.filter((c) => c.to !== "/smartcycle?novo=1");
  const navigate = useNavigate();
  const { isAdmin, user } = useAuth();
  const { data: minhasViagens = [] } = useQuery({ queryKey: ['viagem-hoje', user?.id, hojeRota()], enabled: !!user, queryFn: () => viagensEmAndamento(hojeRota(), user!.id) });
  const viagemHoje = minhasViagens[0];
  const { pendentes: rotasPendentes, aprovacoes } = useRotasAlertas();
  const ativBadge = useAtividadesBadge();
  const { data: incompletas } = useOrganizacoesIncompletas();
  const incompletasTotal = incompletas?.total ?? 0;
  const { data: inscricoes } = useMinhasInscricoes();
  // Só aparece quando a tabela já existe (null = servidor ainda sem push) e não há aparelho ativo.
  const comissao = useComissao();
  const emJogo = comissao.data && comissao.data.lista.length ? resumoComissao(comissao.data.lista).emJogo : null;
  const semPush = Array.isArray(inscricoes) && !inscricoes.some((i) => i.ativo);
  return (
    <div className="min-h-screen bg-muted/20">
      <header className="bg-background border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">LS</div>
            <div>
              <div className="font-semibold leading-tight">SmartCycle LS</div>
              <div className="text-xs text-muted-foreground leading-tight">Calculadora Comercial</div>
            </div>
          </div>
          <AppHeader />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10 space-y-10">
        {semPush && (
          <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
            <BellRing className="w-5 h-5 shrink-0 text-primary" />
            <div className="flex-1 text-sm">Ative as notificações no celular para receber os avisos que pedem ação.</div>
            <Button size="sm" variant="outline" onClick={() => navigate("/notificacoes/ativar")}>Ativar notificações</Button>
          </div>
        )}
        {incompletasTotal > 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
            <div className="flex-1 text-sm">
              <span className="font-semibold">{incompletasTotal}</span>{" "}
              {incompletasTotal === 1 ? "organização precisa" : "organizações precisam"} de dados completos
            </div>
            <Button size="sm" variant="outline" className="border-amber-400 bg-white hover:bg-amber-100"
              onClick={() => navigate("/organizacoes?filtro=incompletas")}>
              Ver lista
            </Button>
          </div>
        )}

        {viagemHoje && (() => { const v = viagemHoje.paradas.filter((p) => p.tipo !== 'pernoite'); return (
          <Card onClick={() => navigate(`/viagens/${viagemHoje.id}/hoje`)} className="p-6 cursor-pointer border-primary bg-primary/5 hover:shadow-md flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg bg-primary text-primary-foreground flex items-center justify-center"><Route className="w-7 h-7" /></div>
            <div className="flex-1"><h2 className="text-xl font-semibold">Viagem de hoje</h2><p className="text-sm text-muted-foreground">{v.filter(paradaInformada).length} de {v.length} paradas informadas · toque para registrar visitas, informativos e gastos</p></div>
            <Button size="lg">Abrir</Button>
          </Card>); })()}

        <section className="space-y-4">
          <ProximaReuniaoWidget />
          <h2 className="text-lg font-semibold">Visão geral</h2>
          <CrmWidgets />
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">O que você quer fazer?</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {isAdmin && aprovacoes > 0 && <Card className="p-6 border-primary sm:col-span-2 flex items-center gap-4"><Route className="w-6 h-6 text-primary" /><Button variant="outline" onClick={() => navigate('/rotas/aprovacoes')}>Rotas p/ aprovar ({aprovacoes})</Button></Card>}
          {cards.map((c: any) => {
            const Icon = c.icon;
            const showBadge = c.badgeKey === "atividades" && ativBadge > 0;
            const showOrgBadge = c.to === "/organizacoes" && incompletasTotal > 0;
            return (
              <Card
                key={c.title}
                onClick={() => navigate(c.to)}
                className="p-6 cursor-pointer hover:shadow-md hover:border-primary/40 transition-all group relative"
              >
                {c.to === '/rotas' && rotasPendentes.length > 0 && <span title="Prestação de contas pendente" className="absolute top-3 right-3 min-w-5 h-5 px-1.5 rounded-full bg-destructive text-destructive-foreground text-xs font-semibold flex items-center justify-center">{rotasPendentes.length}</span>}
                {showBadge && (
                  <span className="absolute top-3 right-3 min-w-5 h-5 px-1.5 rounded-full bg-destructive text-destructive-foreground text-xs font-semibold flex items-center justify-center">
                    {ativBadge}
                  </span>
                )}
                {showOrgBadge && (
                  <span className="absolute top-3 right-3 min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-white text-xs font-semibold flex items-center justify-center" title="Organizações incompletas">
                    {incompletasTotal}
                  </span>
                )}
                <div className={`w-12 h-12 rounded-lg ${c.color} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-1">{c.title}</h3>
                <p className="text-sm text-muted-foreground">{c.desc}</p>
              </Card>
            );
          })}
          {comissao.pode && (
            <Card onClick={() => navigate("/comissoes")} className="p-6 cursor-pointer hover:shadow-md hover:border-primary/40 transition-all group relative">
              <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <Coins className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg mb-1">Comissões</h3>
              <p className="text-sm text-muted-foreground">
                {emJogo !== null ? <><span className="font-semibold text-primary">{emJogo.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })}</span> em jogo</> : "Quanto você ganha fechando seus orçamentos"}
              </p>
            </Card>
          )}
        </div>
        </section>
      </main>
    </div>
  );
}
