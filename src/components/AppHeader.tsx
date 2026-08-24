import Link from "next/link";
import { signOut } from "@/auth";

export function AppHeader({
  userName,
  backHref,
  title,
}: {
  userName: string;
  backHref?: string;
  title?: string;
}) {
  return (
    <header className="sticky top-0 z-10 bg-brand-800 text-white shadow-md">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {backHref && (
            <Link
              href={backHref}
              aria-label="Voltar"
              className="shrink-0 rounded-full h-9 w-9 flex items-center justify-center bg-white/10 hover:bg-white/20"
            >
              ←
            </Link>
          )}
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-brand-200 leading-none mb-0.5">
              Blue Park Foz
            </p>
            <p className="font-semibold leading-tight truncate">
              {title ?? "Checklist Guarda-Vidas"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-sm text-brand-100 truncate max-w-[140px]">
            {userName}
          </span>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              className="text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-lg px-3 py-2"
            >
              Sair
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
