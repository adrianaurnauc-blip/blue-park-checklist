"use client";

import { useTransition } from "react";
import Link from "next/link";
import { markConforme } from "../actions";

export function ChecklistItemRow({
  checklistId,
  itemId,
  label,
  result,
  nonConformityCode,
}: {
  checklistId: string;
  itemId: string;
  label: string;
  result: "CONFORME" | "NAO_CONFORME" | null;
  nonConformityCode: string | null;
}) {
  const [pending, startTransition] = useTransition();

  if (result === "CONFORME") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-success bg-success-bg px-4 py-3">
        <span className="text-sm font-medium text-brand-900">{label}</span>
        <span className="shrink-0 text-success font-semibold text-sm flex items-center gap-1">
          ✓ Conforme
        </span>
      </div>
    );
  }

  if (result === "NAO_CONFORME") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-danger bg-danger-bg px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-brand-900">{label}</p>
          {nonConformityCode && (
            <p className="text-xs text-danger font-semibold">
              ⚠ {nonConformityCode}
            </p>
          )}
        </div>
        {nonConformityCode && (
          <Link
            href={`/ocorrencias/${nonConformityCode}`}
            className="shrink-0 text-xs font-semibold text-brand-700 underline"
          >
            Ver
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-brand-100 bg-white px-4 py-3">
      <p className="text-sm font-medium text-brand-900 mb-2">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(() => markConforme(checklistId, itemId))
          }
          className="rounded-lg bg-success text-white font-semibold py-3 text-sm disabled:opacity-60"
        >
          Conforme
        </button>
        <Link
          href={`/checklist/${checklistId}/nao-conformidade/${itemId}`}
          className="rounded-lg bg-danger text-white font-semibold py-3 text-sm text-center flex items-center justify-center"
        >
          Não Conforme
        </Link>
      </div>
    </div>
  );
}
