"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import NeighborhoodSelect from "@/components/profile/NeighborhoodSelect";
import NeighborhoodFilter from "@/components/profile/NeighborhoodFilter";
import type { UserProfile } from "@/types";

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [neighborhood, setNeighborhood] = useState("");
  const [acceptedNeighborhoods, setAcceptedNeighborhoods] = useState<string[]>(
    [],
  );
  const [genderPreference, setGenderPreference] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const prof = await api.get<UserProfile>("/api/users/me");
        setProfile(prof);
        setNeighborhood(prof.neighborhood);
        setAcceptedNeighborhoods(prof.accepted_neighborhoods ?? []);
      } catch (err) {
        setMessage(
          err instanceof Error ? err.message : "Erro ao carregar perfil",
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function saveProfile() {
    setSaving(true);
    setMessage(null);
    try {
      await api.put("/api/users/me", {
        neighborhood,
        accepted_neighborhoods: acceptedNeighborhoods,
        gender_preference: genderPreference || null,
      });
      setMessage("Perfil salvo!");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Carregando...</p>;
  if (!profile) return <p>{message ?? "Erro ao carregar perfil"}</p>;

  return (
    <div>
      <h1>Meu perfil</h1>
      <p>{profile.full_name}</p>
      <p>{profile.email}</p>

      {message && <p>{message}</p>}

      <NeighborhoodSelect value={neighborhood} onChange={setNeighborhood} />

      <div>
        <label htmlFor="gender_preference">Preferência de gênero</label>
        <select
          id="gender_preference"
          value={genderPreference}
          onChange={(e) => setGenderPreference(e.target.value)}
        >
          <option value="">Sem preferência</option>
          <option value="MALE">Masculino</option>
          <option value="FEMALE">Feminino</option>
          <option value="NON-BINARY">Não Binário</option>
        </select>
      </div>

      <NeighborhoodFilter
        selected={acceptedNeighborhoods}
        onChange={setAcceptedNeighborhoods}
      />

      <button onClick={saveProfile} disabled={saving}>
        {saving ? "Salvando..." : "Salvar perfil"}
      </button>
    </div>
  );
}
