"use client";

import { useRef, useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { createNonConformity } from "@/app/checklist/actions";
import { Button } from "@/components/ui/Button";

type YesNo = "SIM" | "NAO";
type Isolation = "SIM" | "NAO" | "NAO_SE_APLICA";

function ToggleGroup<T extends string>({
  label,
  value,
  onChange,
  options,
  required = true,
}: {
  label: string;
  value: T | null;
  onChange: (v: T) => void;
  options: { value: T; text: string }[];
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-brand-900 mb-1">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
      >
        {options.map((opt) => (
          <button
            type="button"
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg border-2 py-3 text-sm font-semibold transition-colors ${
              value === opt.value
                ? "bg-brand-600 border-brand-600 text-white"
                : "bg-white border-brand-200 text-brand-700"
            }`}
          >
            {opt.text}
          </button>
        ))}
      </div>
    </div>
  );
}

export function NonConformityForm({
  checklistId,
  itemId,
}: {
  checklistId: string;
  itemId: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [description, setDescription] = useState("");
  const [immediateRisk, setImmediateRisk] = useState<YesNo | null>(null);
  const [needsMaintenance, setNeedsMaintenance] = useState<YesNo | null>(null);
  const [isolation, setIsolation] = useState<Isolation | null>(null);
  const [observations, setObservations] = useState("");
  const [isolationNote, setIsolationNote] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const previews = photos.map((f) => URL.createObjectURL(f));

  function handleFiles(files: FileList | null) {
    if (!files) return;
    setPhotos((prev) => [...prev, ...Array.from(files)]);
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function submit() {
    setError(null);
    if (!description.trim()) {
      setError("Descreva o problema encontrado.");
      return;
    }
    if (!immediateRisk) {
      setError('Informe se existe risco imediato.');
      return;
    }
    if (!needsMaintenance) {
      setError("Informe se necessita manutenção.");
      return;
    }
    if (!isolation) {
      setError("Informe se a área/equipamento foi isolado.");
      return;
    }

    const formData = new FormData();
    formData.set("description", description);
    formData.set("immediateRisk", immediateRisk);
    formData.set("needsMaintenance", needsMaintenance);
    formData.set("isolation", isolation);
    formData.set("isolationNote", isolationNote);
    formData.set("observations", observations);
    for (const photo of photos) formData.append("photos", photo);

    startTransition(async () => {
      try {
        await createNonConformity(checklistId, itemId, formData);
      } catch (err) {
        unstable_rethrow(err);
        setError(err instanceof Error ? err.message : "Erro inesperado.");
      }
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex flex-col gap-5 pb-6"
    >
      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Descrição do problema <span className="text-danger">*</span>
        </label>
        <textarea
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Descreva o que foi encontrado..."
          className="w-full rounded-lg border-2 border-brand-200 px-4 py-3 focus:border-brand-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Fotografia
        </label>
        <div className="flex gap-2 flex-wrap mb-2">
          {previews.map((src, i) => (
            <div key={i} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- prévia local de arquivo do dispositivo (blob URL), não otimizável pelo next/image */}
              <img
                src={src}
                alt={`Foto ${i + 1}`}
                className="h-20 w-20 object-cover rounded-lg border border-brand-200"
              />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="absolute -top-2 -right-2 bg-danger text-white rounded-full h-6 w-6 text-xs font-bold"
                aria-label="Remover foto"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="rounded-lg border-2 border-brand-300 text-brand-700 font-semibold py-3 text-sm text-center cursor-pointer">
            📷 Tirar Foto
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
          <label className="rounded-lg border-2 border-brand-300 text-brand-700 font-semibold py-3 text-sm text-center cursor-pointer">
            🖼 Escolher da Galeria
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        </div>
      </div>

      <ToggleGroup
        label="Existe risco imediato?"
        value={immediateRisk}
        onChange={setImmediateRisk}
        options={[
          { value: "SIM", text: "Sim" },
          { value: "NAO", text: "Não" },
        ]}
      />

      {immediateRisk === "SIM" && (
        <div className="rounded-lg border-2 border-danger bg-danger-bg px-4 py-3 text-sm text-danger font-semibold">
          ⚠ ATENÇÃO: comunique IMEDIATAMENTE a liderança responsável por rádio
          ou pessoalmente. Não dependa apenas deste sistema para situações de
          risco imediato.
        </div>
      )}

      <ToggleGroup
        label="Necessita manutenção?"
        value={needsMaintenance}
        onChange={setNeedsMaintenance}
        options={[
          { value: "SIM", text: "Sim" },
          { value: "NAO", text: "Não" },
        ]}
      />

      <ToggleGroup
        label="A área/equipamento foi isolado?"
        value={isolation}
        onChange={setIsolation}
        options={[
          { value: "SIM", text: "Sim" },
          { value: "NAO", text: "Não" },
          { value: "NAO_SE_APLICA", text: "N/A" },
        ]}
      />

      {isolation === "SIM" && (
        <div>
          <label className="block text-sm font-semibold text-brand-900 mb-1">
            Observação sobre o isolamento
          </label>
          <textarea
            value={isolationNote}
            onChange={(e) => setIsolationNote(e.target.value)}
            rows={2}
            className="w-full rounded-lg border-2 border-brand-200 px-4 py-3 focus:border-brand-500 focus:outline-none"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-brand-900 mb-1">
          Observações (opcional)
        </label>
        <textarea
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
          rows={3}
          className="w-full rounded-lg border-2 border-brand-200 px-4 py-3 focus:border-brand-500 focus:outline-none"
        />
      </div>

      {error && (
        <p className="text-sm font-medium text-danger bg-danger-bg border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <Button type="submit" variant="danger" disabled={pending}>
        {pending ? "Enviando..." : "Enviar Não Conformidade"}
      </Button>
    </form>
  );
}
