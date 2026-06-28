import type { Match } from "@/types";

const DAY_LABELS: Record<string, string> = {
  MONDAY: "Segunda-feira",
  TUESDAY: "Terça-feira",
  WEDNESDAY: "Quarta-feira",
  THURSDAY: "Quinta-feira",
  FRIDAY: "Sexta-feira",
  SATURDAY: "Sábado",
};

const ROLE_LABELS: Record<string, string> = {
  DRIVER: "Motorista",
  PASSENGER: "Passageiro",
};

const GENDER_LABELS: Record<string, string> = {
  MALE: "Masculino",
  FEMALE: "Feminino",
  "NON-BINARY": "Não Binário",
  PREFER_NOT_TO_SAY: "Prefiro não informar",
};

export default function MatchCard({ match }: { match: Match }) {
  const whatsappUrl = `https://wa.me/55${match.user.whatsapp.replace(/\D/g, "")}`;

  return (
    <div>
      <h3>{match.user.full_name}</h3>
      {match.user.semester != null && (
        <p>
          <strong>Semestre:</strong> {match.user.semester}º
        </p>
      )}
      {match.user.gender && (
        <p>
          <strong>Gênero:</strong>{" "}
          {GENDER_LABELS[match.user.gender] ?? match.user.gender}
        </p>
      )}

      <p>
        <strong>Dia:</strong> {DAY_LABELS[match.day] ?? match.day}
      </p>
      <p>
        <strong>Você vai como:</strong>{" "}
        {ROLE_LABELS[match.my_role] ?? match.my_role}
      </p>
      <p>
        <strong>Seu horário:</strong> {match.my_departure} → {match.my_return}
      </p>
      <p>
        <strong>Horário deles:</strong> {match.their_departure} →{" "}
        {match.their_return}
      </p>
      <p>
        <strong>Bairro:</strong> {match.their_neighborhood}
      </p>
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
        Contatar no WhatsApp
      </a>
    </div>
  );
}
