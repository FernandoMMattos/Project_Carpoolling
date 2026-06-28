"use client";

import { api } from "@/lib/api";
import { saveToken } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import NeighborhoodSelect from "../profile/NeighborhoodSelect";
import type { AuthResponse } from "@/types";

const COURSES = [
  "Engenharia de Computação",
  "Ciência da Computação",
  "Sistemas de Informação",
  "Engenharia Civil",
  "Engenharia Elétrica",
  "Medicina",
  "Direito",
  "Administração",
  "Pedagogia",
  "Psicologia",
  "Outros",
];

export default function RegisterForm() {
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    whatsapp: "",
    registration: "",
    course: "",
    gender: "",
    semester: 1,
    neighborhood: "",
  });

  function set(field: keyof typeof form, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await api.post<AuthResponse>("/api/auth/register", form);
      saveToken(data.token);
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao cadastrar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Criar conta</h1>

      {error && <span>{error}</span>}

      <div>
        <label htmlFor="full_name">Nome completo</label>
        <input
          id="full_name"
          value={form.full_name}
          onChange={(e) => set("full_name", e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          type="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="password">Senha</label>
        <input
          id="password"
          type="password"
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="gender">Gênero</label>
        <select
          id="gender"
          value={form.gender}
          onChange={(e) => set("gender", e.target.value)}
          required
        >
          <option value="">Selecione</option>
          <option value="MALE">Masculino</option>
          <option value="FEMALE">Feminino</option>
          <option value="NON-BINARY">Não Binário</option>
          <option value="PREFER_NOT_TO_SAY">Prefiro não informar</option>
        </select>
      </div>

      <div>
        <label htmlFor="whatsapp">Whatsapp (com DDD)</label>
        <input
          id="whatsapp"
          value={form.whatsapp}
          onChange={(e) => set("whatsapp", e.target.value)}
          placeholder="719XXXXXXXX"
          required
        />
      </div>

      <div>
        <label htmlFor="registration">Matrícula</label>
        <input
          id="registration"
          value={form.registration}
          onChange={(e) => set("registration", e.target.value)}
          required
          minLength={9}
          maxLength={9}
        />
      </div>

      <div>
        <label htmlFor="course">Curso</label>
        <select
          id="course"
          value={form.course}
          onChange={(e) => set("course", e.target.value)}
          required
        >
          <option value="">Selecione</option>
          {COURSES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="semester">Semestre</label>
        <select
          id="semester"
          value={form.semester}
          onChange={(e) => set("semester", Number(e.target.value))}
          required
        >
          <option value="">Selecione</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((s) => (
            <option key={s} value={s}>
              {s}º semestre
            </option>
          ))}
        </select>
      </div>

      <NeighborhoodSelect
        value={form.neighborhood}
        onChange={(v) => set("neighborhood", v)}
      />

      <button type="submit" disabled={loading}>
        {loading ? "Cadastrando..." : "Criar conta"}
      </button>

      <span>
        Já tem conta? <a href="/login">Entrar</a>
      </span>
    </form>
  );
}
