import { NEIGHBORHOODS } from "@/lib/neighborhoods";

interface Props {
  selected: string[];
  onChange: (neighborhoods: string[]) => void;
}

export default function NeighborhoodFilter({ selected, onChange }: Props) {
  function toggle(neighborhood: string) {
    if (selected.includes(neighborhood)) {
      onChange(selected.filter((n) => n !== neighborhood));
    } else {
      onChange([...selected, neighborhood]);
    }
  }

  return (
    <div>
      <p>
        Bairros que aceito atender como motorista{" "}
        <small>(vazio = aceito todos)</small>
      </p>
      {NEIGHBORHOODS.map((n) => (
        <label key={n} style={{ display: "block" }}>
          <input
            type="checkbox"
            checked={selected.includes(n)}
            onChange={() => toggle(n)}
          />
          {n}
        </label>
      ))}
    </div>
  );
}
