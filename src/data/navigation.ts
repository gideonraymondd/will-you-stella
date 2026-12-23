export const navigation = [
  { id: "home", label: "Beranda", icon: "⌂" },
  { id: "scan", label: "Scan QR", icon: "▦" },
  { id: "reasons", label: "Stoples alasan", icon: "♡" },
  { id: "gallery", label: "Galeri 3D", icon: "▧" },
  { id: "booth", label: "Photobooth", icon: "▣" },
  { id: "question", label: "Pertanyaan", icon: "✉" },
] as const;

export type Page = (typeof navigation)[number]["id"];
