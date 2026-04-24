"use client";

import { useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("Masukkan email akun Anda untuk menerima tautan pemulihan.");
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

    setPending(true);
    setTone("neutral");
    setStatus("Mengirim tautan pemulihan...");

    try {
      const redirectTo = `${window.location.origin}/auth/confirm?next=/reset-password`;
      const result = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });

      if (result.error) {
        setTone("error");
        setStatus(result.error.message);
        return;
      }

      setTone("success");
      setStatus("Tautan pemulihan sudah dikirim. Cek inbox email Anda.");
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
      <button className="thread-button" type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim tautan reset"}
      </button>
      <p className="auth-feedback" data-tone={tone}>
        {status}
      </p>
    </form>
  );
}
