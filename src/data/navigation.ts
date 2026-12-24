export const navigation = [
  { id: "home", label: "Beranda", icon: "⌂" },
  { id: "gifts", label: "Hadiah", icon: "▦" },
  { id: "reasons", label: "Stoples alasan", icon: "♡" },
  { id: "gallery", label: "Galeri 3D", icon: "▧" },
  { id: "booth", label: "Photobooth", icon: "▣" },
  { id: "question", label: "Pertanyaan", icon: "✉" },
  { id: "tba", label: "TBA", icon: "✧" },
] as const;

export type Page = (typeof navigation)[number]["id"];
