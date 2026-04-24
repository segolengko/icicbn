"use client";

import { startTransition, useState } from "react";

import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      return;
    }

    setPending(true);

    try {
      await supabase.auth.signOut();

      startTransition(() => {
        router.replace("/login");
        router.refresh();
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <button className="signout-button" type="button" onClick={handleSignOut} disabled={pending}>
      {pending ? "Keluar..." : "Keluar"}
    </button>
  );
}
