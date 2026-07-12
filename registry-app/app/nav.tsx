"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Nav() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!email) {
      setIsAdmin(false);
      return;
    }
    fetch("/api/is-admin")
      .then((r) => r.json())
      .then((d) => setIsAdmin(!!d.isAdmin))
      .catch(() => setIsAdmin(false));
  }, [email]);

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          SHIPPED
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/" className="text-neutral-600 hover:text-neutral-900">
            Gallery
          </Link>
          {email && (
            <Link href="/submit" className="text-neutral-600 hover:text-neutral-900">
              Submit project
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="text-neutral-600 hover:text-neutral-900">
              Review queue
            </Link>
          )}
          {email === undefined ? null : email ? (
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.href = "/";
              }}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-neutral-700 hover:bg-neutral-100"
            >
              {email} · Sign out
            </button>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-neutral-900 px-3 py-1.5 text-white hover:bg-neutral-700"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
