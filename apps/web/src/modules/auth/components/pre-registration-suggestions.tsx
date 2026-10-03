"use client";

import { Building2, CheckCircle2, X } from "lucide-react";
import { useEffect, useState } from "react";

import {
  preRegistrationsService,
  type PreRegistrationMatch,
} from "@/services/companies/companies.service";

const DEBOUNCE_MS = 400;

function isSearchable(query: string): boolean {
  const term = query.trim();
  const compact = term.replace(/[\s./-]/g, "");
  if (/^\d+$/.test(compact)) return compact.length >= 5;
  return term.length >= 3;
}

/**
 * Busca, com debounce, pré-cadastros feitos por um agente DMC que combinem
 * com a razão social ou o CNPJ que o usuário está digitando.
 */
export function usePreRegistrationMatches(query: string, enabled: boolean) {
  const [matches, setMatches] = useState<PreRegistrationMatch[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !isSearchable(query)) {
      setMatches([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      preRegistrationsService
        .search(query.trim(), { signal: controller.signal })
        .then((data) => setMatches(data.items))
        .catch(() => {
          if (!controller.signal.aborted) setMatches([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, enabled]);

  return { matches, loading };
}

type SuggestionsProps = {
  matches: PreRegistrationMatch[];
  applyingId: string | null;
  onSelect: (match: PreRegistrationMatch) => void;
  onDismiss: () => void;
};

export function PreRegistrationSuggestions({
  matches,
  applyingId,
  onSelect,
  onDismiss,
}: SuggestionsProps) {
  if (matches.length === 0) return null;
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-4" role="region" aria-live="polite">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Encontramos um pré-cadastro da sua empresa</p>
          <p className="text-xs text-muted-foreground">
            Selecione a empresa para preencher os dados automaticamente.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Não é minha empresa"
          title="Não é minha empresa"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <ul className="space-y-2">
        {matches.map((match) => (
          <li key={match.id}>
            <button
              type="button"
              disabled={applyingId !== null}
              onClick={() => onSelect(match)}
              className="flex w-full items-center gap-3 rounded-md border bg-background px-3 py-2 text-left text-sm transition-colors hover:border-primary hover:bg-primary/5 disabled:opacity-60"
            >
              <Building2 className="size-4 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{match.legal_name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {[match.trade_name, `CNPJ ${match.tax_id_masked}`,
                    match.city ? `${match.city}/${match.state ?? ""}` : null]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
              <span className="text-xs font-medium text-primary">
                {applyingId === match.id ? "Preenchendo…" : "Usar dados"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PreRegistrationApplied({
  legalName,
  onClear,
}: {
  legalName: string;
  onClear: () => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
      <p className="flex-1">
        Dados preenchidos a partir do pré-cadastro de <strong>{legalName}</strong>. Confira e
        complete as informações antes de continuar.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="text-xs font-medium text-muted-foreground underline-offset-2 hover:underline"
      >
        Limpar
      </button>
    </div>
  );
}
