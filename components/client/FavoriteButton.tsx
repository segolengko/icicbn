"use client";

import { useEffect, useState } from "react";

type FavoriteButtonProps = {
  label: string;
  value: string;
  initialActive?: boolean;
};

export function FavoriteButton({ label, value, initialActive = false }: FavoriteButtonProps) {
  const [active, setActive] = useState(initialActive);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setActive(initialActive);
  }, [initialActive]);

  const toggleFavorite = async () => {
    const nextValue = !active;
    setPending(true);

    try {
      const response = await fetch("/api/profile/favorite-team", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          favoriteTeam: nextValue ? value : "",
        }),
      });

      const payload = (await response.json()) as { persisted?: boolean };
      setActive(Boolean(payload.persisted) && nextValue);
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      className={`favorite-button ${active ? "is-active" : ""}`}
      type="button"
      onClick={toggleFavorite}
      aria-label={`Favoritkan ${label}`}
      disabled={pending}
    >
      {active ? "Tersimpan" : "Ikuti"}
    </button>
  );
}
