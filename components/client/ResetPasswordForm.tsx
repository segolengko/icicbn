"use client";

import { startTransition, useState } from "react";

import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type SyncProfilePayload = {
  ok?: boolean;
  username?: string;
  error?: string;
};

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("Masukkan kata sandi baru untuk akun ICI Cirebon Anda.");
  const [tone, setTone] = useState<"neutral" | "error" | "success">("neutral");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      setTone("error");
      setStatus("Konfigurasi Supabase publik belum lengkap.");
      return;
    }

    if (password.length < 6) {
      setTone("error");
      setStatus("Kata sandi baru minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setTone("error");
      setStatus("Konfirmasi kata sandi belum cocok.");
      return;
    }

    setPending(true);
    setTone("neutral");
    setStatus("Menyimpan kata sandi baru...");

    try {
      const updateResult = await supabase.auth.updateUser({
        password,
      });

      if (updateResult.error) {
        setTone("error");
        setStatus(updateResult.error.message);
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

      await supabase.auth.signOut();

      setTone("success");
      setStatus("Kata sandi berhasil diperbarui. Silakan masuk lagi.");

      startTransition(() => {
        const nextPath =
          syncResponse.ok && syncPayload.ok && syncPayload.username
            ? `/login?updated=1&next=/profile/${syncPayload.username}`
            : "/login?updated=1";

        router.replace(nextPath);
        router.refresh();
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="composer-form" onSubmit={handleSubmit}>
      <input
        type="password"
        placeholder="Kata sandi baru"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={pending}
        minLength={6}
        required
      />
      <input
        type="password"
        placeholder="Ulangi kata sandi baru"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        disabled={pending}
        minLength={6}
        required
      />
      <button className="thread-button" type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Perbarui kata sandi"}
      </button>
      <p className="auth-feedback" data-tone={tone}>
        {status}
      </p>
    </form>
  );
}
