"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "stella-reasons-v1";

type JarState = {
  picked: number[];
  favorites: number[];
  last: number | null;
};

const emptyState: JarState = { picked: [], favorites: [], last: null };

// Progres hanya di memori: reload halaman mengulang dari awal.
export function useReasonJar(total: number) {
  const [state, setState] = useState<JarState>(emptyState);

  // Bersihkan sisa data penyimpanan lama agar tidak ikut terbaca.
  useEffect(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* localStorage tidak tersedia: abaikan. */
    }
  }, []);

  // Acak dari yang belum diambil. Kalau semua sudah diambil, stoples diisi ulang.
  const pick = useCallback((): number | null => {
    const all = Array.from({ length: total }, (_, i) => i);
    const left = all.filter((i) => !state.picked.includes(i));
    const pool = left.length ? left : all;
    if (!pool.length) return null;
    const choice = pool[Math.floor(Math.random() * pool.length)];
    setState((current) => ({
      ...current,
      picked: [...(left.length ? current.picked : []), choice],
      last: choice,
    }));
    return choice;
  }, [state.picked, total]);

  const setLast = useCallback((index: number) => {
    setState((current) => ({ ...current, last: index }));
  }, []);

  const toggleFavorite = useCallback((index: number) => {
    setState((current) => ({
      ...current,
      favorites: current.favorites.includes(index)
        ? current.favorites.filter((i) => i !== index)
        : [...current.favorites, index],
    }));
  }, []);

  return {
    picked: state.picked,
    favorites: state.favorites,
    last: state.last,
    pick,
    setLast,
    toggleFavorite,
  };
}
