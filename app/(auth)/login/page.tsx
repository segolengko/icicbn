import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/client/LoginForm";
import { AuthFrame } from "@/components/server/AuthFrame";
import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { appendQueryParam, resolvePostAuthPath, sanitizeNextPath } from "@/lib/utils/redirect";

function getLoginNotice(status?: string) {
  if (status === "updated") {
    return {
      tone: "success" as const,
      message: "Kata sandi berhasil diperbarui. Silakan masuk dengan password baru Anda.",
    };
  }

  if (status === "confirmed") {
    return {
      tone: "success" as const,
      message: "Email berhasil dikonfirmasi. Akun Anda siap dipakai.",
    };
  }

  if (status === "invalid-link") {
    return {
      tone: "error" as const,
      message: "Tautan autentikasi tidak valid atau sudah kedaluwarsa.",
    };
  }

  if (status === "missing-session") {
    return {
      tone: "error" as const,
      message: "Sesi autentikasi tidak ditemukan. Coba masuk ulang atau kirim tautan baru.",
    };
  }

  if (status === "profile-sync-failed") {
    return {
      tone: "error" as const,
      message: "Akun berhasil diverifikasi, tetapi profil gagal disiapkan. Coba masuk ulang.",
    };
  }

  return {
    tone: "neutral" as const,
    message: "Masuk untuk menyimpan prediksi, forum, dan tim favorit Anda.",
  };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; updated?: string; confirmed?: string; auth?: string }>;
}) {
  const query = await searchParams;
  const nextPath = sanitizeNextPath(query.next);
  const noticeKey =
    query.updated === "1"
      ? "updated"
      : query.confirmed === "1"
        ? "confirmed"
        : query.auth;
  const notice = getLoginNotice(noticeKey);
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const userResult = await supabase.auth.getUser();
    const user = userResult.data.user;

    if (user) {
      const profileResult = await ensureProfileForUser(supabase, user);
      const redirectPath = profileResult.profile ? resolvePostAuthPath(profileResult.profile.username, nextPath) : "/";

      redirect(query.confirmed === "1" ? appendQueryParam(redirectPath, "confirmed", "1") : redirectPath);
    }
  }

  return (
    <AuthFrame
      kicker="Masuk"
      title="Masuk ke ruang matchday"
      description="Akses prediksi, diskusi forum, dan profil Inter Anda dari satu akun yang konsisten."
      spotlight="Kembali ke ruang ICI Cirebon."
      spotlightLabel="Server + client auth"
      highlights={[
        "Prediksi dan poin tetap tersimpan di akun Anda.",
        "Forum, favorit tim, dan profil ikut sinkron di semua device.",
        "Sesi Supabase sudah dipoles agar App Router lebih konsisten.",
      ]}
      footer={
        <>
          <p className="helper-copy">
            Butuh bantuan akses? <Link className="text-link" href="/forgot-password">Reset kata sandi</Link>
          </p>
          <p className="helper-copy">
            Belum punya akun?{" "}
            <Link className="text-link" href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"}>
              Daftar di sini
            </Link>
          </p>
        </>
      }
    >
      <LoginForm nextPath={nextPath} initialMessage={notice.message} initialTone={notice.tone} />
    </AuthFrame>
  );
}
