"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { finishChecklist } from "../actions";

export function FinishBar({
  checklistId,
  totalItems,
  totalAnswered,
  showGeneralNotes = false,
}: {
  checklistId: string;
  totalItems: number;
  totalAnswered: number;
  showGeneralNotes?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [generalNotes, setGeneralNotes] = useState("");
  const complete = totalAnswered >= totalItems && totalItems > 0;

  return (
    <>
      {showGeneralNotes && (
        <section>
          <h2 className="text-brand-900 font-bold text-base mb-2">
            Outras Observações
          </h2>
          <p className="text-xs text-brand-600 mb-2">
            Campo para itens observados durante a inspeção que não se
            enquadram nos quesitos da lista acima (opcional).
          </p>
          <textarea
            value={generalNotes}
            onChange={(e) => setGeneralNotes(e.target.value)}
            rows={4}
            className="w-full rounded-lg border-2 border-brand-200 px-4 py-3 focus:border-brand-500 focus:outline-none"
          />
        </section>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-brand-100 safe-bottom">
        <div className="max-w-md mx-auto px-4 py-3">
          {error && (
            <p className="text-sm font-medium text-danger mb-2">{error}</p>
          )}
          {!complete && (
            <p className="text-center text-xs text-brand-600 mb-2">
              Responda todos os itens para finalizar ({totalAnswered}/{totalItems})
            </p>
          )}
          <button
            type="button"
            disabled={!complete || pending}
            onClick={() => {
              setError(null);
              startTransition(async () => {
                try {
                  const formData = new FormData();
                  formData.set("generalNotes", generalNotes);
                  await finishChecklist(checklistId, formData);
                } catch (err) {
                  unstable_rethrow(err);
                  setError(err instanceof Error ? err.message : "Erro inesperado.");
                }
              });
            }}
            className="w-full rounded-xl bg-brand-700 disabled:bg-slate-300 text-white font-bold text-lg py-4"
          >
            {pending ? "Finalizando..." : "Finalizar Checklist"}
          </button>
        </div>
      </div>
    </>
  );
}
