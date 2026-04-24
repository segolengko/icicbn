import Link from "next/link";

import { ResetPasswordForm } from "@/components/client/ResetPasswordForm";
import { AuthFrame } from "@/components/server/AuthFrame";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ResetPasswordPage() {
  const supabase = await createSupabaseServerClient();
  const userResult = supabase ? await supabase.auth.getUser() : null;
  const user = userResult?.data.user ?? null;

  return (
    <AuthFrame
      kicker="Pemulihan"
      title="Atur ulang kata sandi"
      description="Simpan password baru lalu lanjutkan lagi ke matchday room dengan sesi yang lebih aman."
      spotlight="Satu langkah sebelum kembali."
      spotlightLabel="Secure recovery"
      highlights={[
        "Password baru disimpan langsung lewat sesi recovery Supabase.",
        "Setelah selesai, user diarahkan kembali ke login dengan notifikasi jelas.",
        "Flow ini sengaja dibuat ringkas agar tidak terasa teknis atau kaku.",
      ]}
      footer={
        !user ? (
          <>
            <p className="helper-copy">
              Sesi pemulihan belum aktif. Buka ulang tautan dari email reset password Anda.
            </p>
            <p className="helper-copy">
              Butuh tautan baru? <Link className="text-link" href="/forgot-password">Kirim ulang dari sini</Link>
            </p>
          </>
        ) : undefined
      }
    >
      {user ? <ResetPasswordForm /> : <p className="helper-copy">Tautan recovery diperlukan untuk membuka form reset password.</p>}
    </AuthFrame>
  );
}
