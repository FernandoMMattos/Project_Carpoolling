"use client";

import { isAuthenticated, removeToken } from "@/lib/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    }
  }, [router]);

  function handleLogout() {
    removeToken();
    router.push("/login");
  }

  return (
    <div>
      <header>
        <Link href="/matches">Matches</Link>
        <Link href="/schedule">Grade Semanal</Link>
        <Link href="/profile">Meu perfil</Link>
        <button onClick={handleLogout}>Sair</button>
      </header>
      <main>{children}</main>
    </div>
  );
}
