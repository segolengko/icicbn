"use client";

import { startTransition, useState } from "react";

import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { resolvePostAuthPath } from "@/lib/utils/redirect";

type SyncProfilePayload = {
  ok?: boolean;
  username?: string;
  error?: string;
};

type LoginFormProps = {
  nextPath?: string | null;
  initialMessage?: string;
  initialTone?: "neutral" | "error" | "success";
};

export function LoginForm({
  nextPath,
  initialMessage = "Masuk untuk menyimpan prediksi, forum, dan tim favorit Anda.",
  initialTone = "neutral",
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState(initialMessage);
  const [tone, setTone] = useState<"neutral" | "error" | "success">(initialTone);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      setTone("error");
      setStatus("Konfigurasi Supabase publik belum lengkap.");
      return;
    }

    setPending(true);
    setTone("neutral");
    setStatus("Memeriksa akun Anda...");

    try {
      const loginResult = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (loginResult.error) {
        setTone("error");
        setStatus(loginResult.error.message);
        return;
      }

      const syncResponse = await fetch("/api/auth/sync-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
      const syncPayload = (await syncResponse.json()) as SyncProfilePayload;

      if (!syncResponse.ok || !syncPayload.ok || !syncPayload.username) {
        setTone("error");
        setStatus(syncPayload.error ?? "Login berhasil, tetapi profil belum siap dipakai.");
        return;
      }

      const username = syncPayload.username;

      setTone("success");
      setStatus("Login berhasil. Mengarahkan ke profil Anda...");

      startTransition(() => {
        router.replace(resolvePostAuthPath(username, nextPath));
        router.refresh();
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="composer-form" onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="nama@contoh.com"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        disabled={pending}
        required
      />
      <input
        type="password"
        placeholder="Kata sandi"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={pending}
        required
      />
      <button className="thread-button" type="submit" disabled={pending}>
        {pending ? "Memproses..." : "Masuk"}
      </button>
      <p className="auth-feedback" data-tone={tone}>
        {status}
      </p>
    </form>
  );
}
