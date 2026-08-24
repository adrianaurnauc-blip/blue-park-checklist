"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { updateOccurrence } from "../actions";
import { Button } from "@/components/ui/Button";
import {
  PRIORITY_DESCRIPTIONS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/labels";
import type { OccurrenceStatus, Priority } from "@prisma/client";

const PRIORITIES: Priority[] = ["MEDIO", "ALTA", "URGENTE", "INTERVENCAO_IMEDIATA"];
const STATUSES: OccurrenceStatus[] = [
  "NOVA",
  "EM_ANALISE",
  "AGUARDANDO_MANUTENCAO",
  "CHAMADO_ABERTO",
  "EM_EXECUCAO",
  "RESOLVIDA",
  "ENCERRADA",
  "CANCELADA",
];

export function OccurrenceLeadershipForm({
  code,
  currentPriority,
  currentStatus,
  currentTicket,
  currentNotes,
  currentJustification,
  infraspeakUrl,
}: {
  code: string;
  currentPriority: Priority | null;
  currentStatus: OccurrenceStatus;
  currentTicket: string | null;
  currentNotes: string | null;
  currentJustification: string | null;
  infraspeakUrl: string | null;
}) {
  const [priority, setPriority] = useState<Priority | "">(currentPriority ?? "");
  const [status, setStatus] = useState<OccurrenceStatus>(currentStatus);
  const [ticket, setTicket] = useState(currentTicket ?? "");
  const [notes, setNotes] = useState(currentNotes ?? "");
  const [justification, setJustification] = useState(currentJustification ?? "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  function save() {
    setError(null);
    setSuccess(false);
    const formData = new FormData();
    formData.set("priority", priority);
    formData.set("priorityJustification", justification);
    formData.set("status", status);
    formData.set("infraspeakTicketNumber", ticket);
    formData.set("leadershipNotes", notes);

    startTransition(async () => {
      try {
        await updateOccurrence(code, formData);
        setSuccess(true);
      } catch (err) {
        unstable_rethrow(err);
        setError(err instanceof Error ? err.message : "Erro inesperado.");
      }
    });
  }

  return (
    <div className="rounded-xl border-2 border-brand-300 bg-white p-4 flex flex-col gap-4">
      <p className="font-bold text-brand-900">Análise da Liderança</p>

      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Prioridade
        </label>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          className="w-full rounded-lg border-2 border-brand-200 px-3 py-3 bg-white focus:border-brand-500 focus:outline-none"
        >
          <option value="">Selecione...</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        {priority && (
          <p className="text-xs text-brand-600 mt-1">
            {PRIORITY_DESCRIPTIONS[priority as Priority]}
          </p>
        )}
      </div>

      {priority === "INTERVENCAO_IMEDIATA" && (
        <div>
          <label className="block text-sm font-semibold text-danger mb-1">
            Justificativa (obrigatória para Intervenção Imediata) *
          </label>
          <textarea
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            rows={2}
            className="w-full rounded-lg border-2 border-danger px-3 py-3 focus:outline-none"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Status
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as OccurrenceStatus)}
          className="w-full rounded-lg border-2 border-brand-200 px-3 py-3 bg-white focus:border-brand-500 focus:outline-none"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Nº do chamado Infraspeak
        </label>
        <input
          type="text"
          value={ticket}
          onChange={(e) => setTicket(e.target.value)}
          placeholder="Ex: 123456"
          className="w-full rounded-lg border-2 border-brand-200 px-3 py-3 focus:border-brand-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => {
            if (infraspeakUrl) {
              window.open(infraspeakUrl, "_blank", "noopener,noreferrer");
            } else {
              alert(
                "O endereço do ambiente Infraspeak ainda não foi configurado (variável INFRASPEAK_BASE_URL). Peça para o time técnico configurar."
              );
            }
          }}
          className="mt-2 w-full rounded-lg border-2 border-brand-300 text-brand-700 font-semibold py-2 text-sm"
        >
          🔗 Abrir Chamado no Infraspeak
        </button>
      </div>

      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Observações da liderança
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full rounded-lg border-2 border-brand-200 px-3 py-3 focus:border-brand-500 focus:outline-none"
        />
      </div>

      {error && (
        <p className="text-sm font-medium text-danger bg-danger-bg border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      {success && (
        <p className="text-sm font-medium text-success bg-success-bg border border-emerald-200 rounded-lg px-3 py-2">
          Alterações salvas.
        </p>
      )}

      <Button type="button" onClick={save} disabled={pending}>
        {pending ? "Salvando..." : "Salvar Alterações"}
      </Button>
    </div>
  );
}
