"use client";

import { startTransition, useEffect, useState } from "react";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

type NoticeKey = "confirmed";

const noticeCopy: Record<
  NoticeKey,
  {
    kicker: string;
    title: string;
    message: string;
  }
> = {
  confirmed: {
    kicker: "Email aktif",
    title: "Verifikasi berhasil disimpan.",
    message: "Akun Anda sudah siap dipakai. Sekarang Anda bisa lanjut ke prediksi, forum, dan profil Inter tanpa hambatan.",
  },
};

export function AuthNoticeToast() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [activeNotice, setActiveNotice] = useState<NoticeKey | null>(null);

  useEffect(() => {
    if (searchParams.get("confirmed") !== "1") {
      return;
    }

    setActiveNotice("confirmed");

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("confirmed");

    const nextHref = nextParams.toString() ? `${pathname}?${nextParams.toString()}` : pathname;

    startTransition(() => {
      router.replace(nextHref, { scroll: false });
    });
  }, [pathname, router, searchParams]);

  useEffect(() => {
    if (!activeNotice) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setActiveNotice(null);
    }, 5200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [activeNotice]);

  if (!activeNotice) {
    return null;
  }

  const notice = noticeCopy[activeNotice];

  return (
    <div className="auth-notice-layer" role="status" aria-live="polite">
      <div className="auth-notice-banner">
        <div className="auth-notice-copy">
          <span className="auth-notice-kicker">{notice.kicker}</span>
          <strong>{notice.title}</strong>
          <p>{notice.message}</p>
        </div>
        <button
          className="auth-notice-close"
          type="button"
          aria-label="Tutup notifikasi"
          onClick={() => setActiveNotice(null)}
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
