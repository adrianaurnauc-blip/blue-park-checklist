"use client";

import { useMemo, useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { startChecklist } from "../actions";

interface Post {
  id: string;
  name: string;
}
interface Area {
  id: string;
  name: string;
  posts: Post[];
}

const SHIFT_OPTIONS = ["Manhã", "Tarde", "Noite", "Integral"];

export function NewChecklistForm({ areas }: { areas: Area[] }) {
  const [areaId, setAreaId] = useState(areas[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const posts = useMemo(
    () => areas.find((a) => a.id === areaId)?.posts ?? [],
    [areaId, areas]
  );

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          try {
            await startChecklist(formData);
          } catch (err) {
            unstable_rethrow(err);
            setError(err instanceof Error ? err.message : "Erro inesperado.");
          }
        });
      }}
      className="flex flex-col gap-5"
    >
      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Área
        </label>
        <select
          name="areaId"
          required
          value={areaId}
          onChange={(e) => setAreaId(e.target.value)}
          className="w-full rounded-lg border-2 border-brand-200 px-4 py-3 bg-white focus:border-brand-500 focus:outline-none"
        >
          {areas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Posto
        </label>
        <select
          name="postId"
          required
          disabled={posts.length === 0}
          className="w-full rounded-lg border-2 border-brand-200 px-4 py-3 bg-white focus:border-brand-500 focus:outline-none disabled:bg-slate-100"
        >
          {posts.length === 0 && <option>Nenhum posto ativo nesta área</option>}
          {posts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Turno
        </label>
        <select
          name="shift"
          required
          className="w-full rounded-lg border-2 border-brand-200 px-4 py-3 bg-white focus:border-brand-500 focus:outline-none"
        >
          {SHIFT_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="text-sm font-medium text-danger bg-danger-bg border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <Button type="submit" disabled={pending || posts.length === 0}>
        {pending ? "Iniciando..." : "Iniciar Inspeção"}
      </Button>
    </form>
  );
}
