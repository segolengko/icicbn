"use client";

import { startTransition, useState } from "react";

import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { resolvePostAuthPath } from "@/lib/utils/redirect";
import { normalizeUsername } from "@/lib/utils/username";

type SyncProfilePayload = {
  ok?: boolean;
  username?: string;
  renamed?: boolean;
  error?: string;
};

type RegisterFormProps = {
  nextPath?: string | null;
};

export function RegisterForm({ nextPath }: RegisterFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("Pilih username unik agar profil Anda mudah ditemukan di forum.");
  const [tone, setTone] = useState<"neutral" | "error" | "success">("neutral");
  const [pending, setPending] = useState(false);
  const [resendPending, setResendPending] = useState(false);
  const [verificationState, setVerificationState] = useState<{
    email: string;
    username: string;
  } | null>(null);

  function buildEmailRedirectTo(targetUsername: string) {
    if (typeof window === "undefined") {
      return "";
    }

    return `${window.location.origin}/auth/confirm?next=${encodeURIComponent(
      resolvePostAuthPath(targetUsername, nextPath)
    )}`;
  }

  async function resendVerificationEmail() {
    const supabase = createSupabaseBrowserClient();

    if (!supabase || !verificationState) {
      setTone("error");
      setStatus("State verifikasi tidak ditemukan. Coba daftar ulang.");
      return;
    }

    setResendPending(true);
    setTone("neutral");
    setStatus("Mengirim ulang email verifikasi...");

    try {
      const resendResult = await supabase.auth.resend({
        type: "signup",
        email: verificationState.email,
        options: {
          emailRedirectTo: buildEmailRedirectTo(verificationState.username),
        },
      });

      if (resendResult.error) {
        setTone("error");
        setStatus(resendResult.error.message);
        return;
      }

      setTone("success");
      setStatus(`Email verifikasi baru sudah dikirim ke ${verificationState.email}.`);
    } finally {
      setResendPending(false);
    }
  }

  function resetVerificationState() {
    setVerificationState(null);
    setTone("neutral");
    setStatus("Pilih username unik agar profil Anda mudah ditemukan di forum.");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      setTone("error");
      setStatus("Konfigurasi Supabase publik belum lengkap.");
      return;
    }

    const normalizedUsername = normalizeUsername(username);

    if (normalizedUsername.length < 3) {
      setTone("error");
      setStatus("Username minimal 3 karakter dan hanya memakai huruf, angka, atau tanda hubung.");
      return;
    }

    setPending(true);
    setTone("neutral");
    setStatus("Menyiapkan akun baru...");

    try {
      const usernameCheck = await supabase
        .from("profiles")
        .select("id")
        .eq("username", normalizedUsername)
        .maybeSingle();

      if (usernameCheck.data) {
        setTone("error");
        setStatus("Username itu sudah dipakai. Coba variasi lain.");
        return;
      }

      if (usernameCheck.error) {
        setTone("error");
        setStatus(usernameCheck.error.message);
        return;
      }

      const registerResult = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            username: normalizedUsername,
          },
          emailRedirectTo: buildEmailRedirectTo(normalizedUsername),
        },
      });

      if (registerResult.error) {
        setTone("error");
        setStatus(registerResult.error.message);
        return;
      }

      if (!registerResult.data.session) {
        setVerificationState({
          email: email.trim(),
          username: normalizedUsername,
        });
        setTone("success");
        setStatus(`Kami sudah mengirim email verifikasi ke ${email.trim()}.`);
        return;
      }

      const syncResponse = await fetch("/api/auth/sync-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: normalizedUsername,
        }),
      });
      const syncPayload = (await syncResponse.json()) as SyncProfilePayload;

      if (!syncResponse.ok || !syncPayload.ok || !syncPayload.username) {
        setTone("error");
        setStatus(syncPayload.error ?? "Akun dibuat, tetapi profil belum siap dipakai.");
        return;
      }

      const username = syncPayload.username;

      setTone("success");
      setStatus(
        syncPayload.renamed
          ? `Akun siap dipakai. Username akhir Anda adalah @${username}.`
          : "Akun berhasil dibuat. Mengarahkan ke profil Anda..."
      );

      startTransition(() => {
        router.replace(resolvePostAuthPath(username, nextPath));
        router.refresh();
      });
    } finally {
      setPending(false);
    }
  }

  if (verificationState) {
    return (
      <div className="auth-confirmation-card">
        <div className="auth-confirmation-head">
          <span className="auth-confirmation-badge">Verifikasi email</span>
          <h2>Cek inbox Anda</h2>
          <p>
            Akun untuk <strong>@{verificationState.username}</strong> sudah dibuat. Sebelum profil aktif di
            hub, klik tautan verifikasi yang kami kirim ke:
          </p>
          <strong className="auth-confirmation-email">{verificationState.email}</strong>
        </div>

        <div className="auth-confirmation-steps">
          <div className="auth-confirmation-step">
            <span>1</span>
            <p>Buka email terbaru dari Supabase Auth atau alamat pengirim project Anda.</p>
          </div>
          <div className="auth-confirmation-step">
            <span>2</span>
            <p>Klik tombol verifikasi untuk mengaktifkan sesi dan profil Anda.</p>
          </div>
          <div className="auth-confirmation-step">
            <span>3</span>
            <p>Jika belum masuk, cek juga folder spam, junk, atau promotions.</p>
          </div>
        </div>

        <div className="auth-confirmation-actions">
          <button
            className="thread-button"
            type="button"
            onClick={() => {
              void resendVerificationEmail();
            }}
            disabled={resendPending}
          >
            {resendPending ? "Mengirim ulang..." : "Kirim ulang email"}
          </button>
          <button className="auth-secondary-button" type="button" onClick={resetVerificationState} disabled={resendPending}>
            Gunakan email lain
          </button>
        </div>

        <p className="auth-feedback" data-tone={tone}>
          {status}
        </p>
      </div>
    );
  }

  return (
    <form className="composer-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Username, mis. nerazzurri-jakarta"
        autoComplete="username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        disabled={pending}
        required
      />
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
        placeholder="Buat kata sandi"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={pending}
        minLength={6}
        required
      />
      <button className="thread-button" type="submit" disabled={pending}>
        {pending ? "Memproses..." : "Buat Akun"}
      </button>
      <p className="auth-feedback" data-tone={tone}>
        {status}
      </p>
    </form>
  );
}
