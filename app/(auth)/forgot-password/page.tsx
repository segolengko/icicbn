import Link from "next/link";
import { redirect } from "next/navigation";

import { ForgotPasswordForm } from "@/components/client/ForgotPasswordForm";
import { AuthFrame } from "@/components/server/AuthFrame";
import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ForgotPasswordPage() {
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const userResult = await supabase.auth.getUser();
    const user = userResult.data.user;

    if (user) {
      const profileResult = await ensureProfileForUser(supabase, user);
      redirect(profileResult.profile ? `/profile/${profileResult.profile.username}` : "/");
    }
  }

  return (
    <AuthFrame
      kicker="Pemulihan"
      title="Pulihkan akses akun"
      description="Kami kirim tautan aman agar Anda bisa kembali ke akun tanpa kehilangan ritme matchday."
      spotlight="Jalur reset yang lebih tenang."
      spotlightLabel="Email recovery"
      highlights={[
        "Tautan reset diarahkan ke route konfirmasi auth internal.",
        "Sesi recovery dipisahkan dari flow login biasa agar lebih aman.",
        "Begitu password diganti, user diarahkan kembali ke alur masuk.",
      ]}
      footer={
        <p className="helper-copy">
          Sudah ingat lagi? <Link className="text-link" href="/login">Kembali ke halaman masuk</Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthFrame>
  );
}
