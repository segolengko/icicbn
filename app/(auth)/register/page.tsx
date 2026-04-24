import Link from "next/link";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/client/RegisterForm";
import { AuthFrame } from "@/components/server/AuthFrame";
import { ensureProfileForUser } from "@/lib/supabase/ensure-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resolvePostAuthPath, sanitizeNextPath } from "@/lib/utils/redirect";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const query = await searchParams;
  const nextPath = sanitizeNextPath(query.next);
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const userResult = await supabase.auth.getUser();
    const user = userResult.data.user;

    if (user) {
      const profileResult = await ensureProfileForUser(supabase, user);
      redirect(profileResult.profile ? resolvePostAuthPath(profileResult.profile.username, nextPath) : "/");
    }
  }

  return (
    <AuthFrame
      kicker="Daftar"
      title="Buat akun suporter Inter"
      description="Siapkan identitas yang rapi untuk prediksi, forum, dan tim favorit Anda. Setelah submit, kami akan minta verifikasi email sebelum profil aktif."
      spotlight="Bangun profil yang terasa resmi."
      spotlightLabel="Auth + profile sync"
      highlights={[
        "Username unik dipakai sebagai identitas profil dan forum.",
        "Setelah verifikasi email, profil otomatis masuk ke cache aplikasi.",
        "Alur daftar disiapkan agar siap tumbuh ke modul komunitas berikutnya.",
      ]}
      footer={
        <p className="helper-copy">
          Sudah punya akun?{" "}
          <Link className="text-link" href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}>
            Ke halaman masuk
          </Link>
        </p>
      }
    >
      <RegisterForm nextPath={nextPath} />
    </AuthFrame>
  );
}
