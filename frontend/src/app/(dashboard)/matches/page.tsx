"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import MatchCard from "@/components/matches/MatchCard";
import type { Match } from "@/types";

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Match[]>("/api/matches")
      .then(setMatches)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erro ao buscar matches"),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Buscando matches...</p>;
  if (error) return <p>{error}</p>;
  if (matches.length === 0)
    return <p>Nenhum match encontrado. Atualize sua grade semanal.</p>;

  return (
    <div>
      <h1>Seus matches</h1>
      {matches.map((match, i) => (
        <MatchCard key={`${match.user.id}-${match.day}-${i}`} match={match} />
      ))}
    </div>
  );
}
