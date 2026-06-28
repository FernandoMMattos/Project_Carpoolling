import Link from "next/link";

export default function LadingPage() {
  return (
    <main>
      <h1>Carona</h1>
      <p>Encontre colegas que fazem o mesmo trajeto que você.</p>
      <nav>
        <Link href="/login">Entrar</Link>
        <Link href="/register">Criar conta</Link>
      </nav>
    </main>
  );
}
