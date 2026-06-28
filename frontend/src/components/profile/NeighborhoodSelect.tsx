import { NEIGHBORHOODS } from "@/lib/neighborhoods";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function NeighborhoodSelect({ value, onChange }: Props) {
  return (
    <div>
      <label htmlFor="neighborhood">Mora no bairro</label>
      <select
        id="neighborhood"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      >
        <option value="">Selecione...</option>
        {NEIGHBORHOODS.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </div>
  );
}
