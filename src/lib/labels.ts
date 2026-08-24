import type { ChecklistType, OccurrenceStatus, Priority } from "@prisma/client";

export const CHECKLIST_TYPE_LABELS: Record<ChecklistType, string> = {
  GUARDA_VIDAS: "Checklist Guarda-Vidas",
  LIDER_ABERTURA: "Checklist de Abertura — Líder de Operações",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  MEDIO: "Médio",
  ALTA: "Alta",
  URGENTE: "Urgente",
  INTERVENCAO_IMEDIATA: "Intervenção Imediata",
};

export const PRIORITY_DESCRIPTIONS: Record<Priority, string> = {
  MEDIO: "Problema que precisa de correção, mas não representa risco imediato à operação.",
  ALTA: "Problema relevante que pode comprometer a segurança, operação ou equipamento e exige tratamento prioritário.",
  URGENTE: "Problema que exige intervenção imediata ou em curtíssimo prazo.",
  INTERVENCAO_IMEDIATA:
    "Situação com potencial de risco direto à segurança dos visitantes ou colaboradores.",
};

export const PRIORITY_STYLES: Record<Priority, string> = {
  MEDIO: "bg-amber-100 text-amber-800 border-amber-300",
  ALTA: "bg-orange-100 text-orange-800 border-orange-300",
  URGENTE: "bg-red-100 text-red-800 border-red-300",
  INTERVENCAO_IMEDIATA: "bg-red-700 text-white border-red-900",
};

export const STATUS_LABELS: Record<OccurrenceStatus, string> = {
  NOVA: "Nova",
  EM_ANALISE: "Em Análise",
  AGUARDANDO_MANUTENCAO: "Aguardando Manutenção",
  CHAMADO_ABERTO: "Chamado Aberto",
  EM_EXECUCAO: "Em Execução",
  RESOLVIDA: "Resolvida",
  ENCERRADA: "Encerrada",
  CANCELADA: "Cancelada",
};

export const STATUS_STYLES: Record<OccurrenceStatus, string> = {
  NOVA: "bg-slate-100 text-slate-800 border-slate-300",
  EM_ANALISE: "bg-blue-100 text-blue-800 border-blue-300",
  AGUARDANDO_MANUTENCAO: "bg-amber-100 text-amber-800 border-amber-300",
  CHAMADO_ABERTO: "bg-purple-100 text-purple-800 border-purple-300",
  EM_EXECUCAO: "bg-cyan-100 text-cyan-800 border-cyan-300",
  RESOLVIDA: "bg-emerald-100 text-emerald-800 border-emerald-300",
  ENCERRADA: "bg-gray-200 text-gray-700 border-gray-400",
  CANCELADA: "bg-gray-100 text-gray-500 border-gray-300 line-through",
};

// Ordem sugerida do fluxo de status (a liderança pode pular etapas quando fizer sentido).
export const STATUS_FLOW: OccurrenceStatus[] = [
  "NOVA",
  "EM_ANALISE",
  "AGUARDANDO_MANUTENCAO",
  "CHAMADO_ABERTO",
  "EM_EXECUCAO",
  "RESOLVIDA",
  "ENCERRADA",
];
