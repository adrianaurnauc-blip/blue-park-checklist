"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { finishChecklist } from "../actions";

export function FinishBar({
  checklistId,
  totalItems,
  totalAnswered,
}: {
  checklistId: string;
  totalItems: number;
  totalAnswered: number;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const complete = totalAnswered >= totalItems && totalItems > 0;

  return (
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
                await finishChecklist(checklistId);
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
  );
}
