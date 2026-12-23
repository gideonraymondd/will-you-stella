export const gifts = [
  {
    code: "KADO-01",
    title: "Powerbank",
    icon: "🔋",
    reason: "Tiap kamu keluar, aku selalu ingat baterai kamu. Sering lowbat dan kamu nggak sempat isi, jadi ini biar kamu selalu punya cadangan.",
  },
  {
    code: "KADO-02",
    title: "Charger",
    icon: "🔌",
    reason: "Aku ingat chargermu rusak. Jadi ini biar kamu nggak repot lagi.",
  },
  {
    code: "KADO-03",
    title: "Loaker",
    icon: "🍪",
    reason: "Waktu ke supermarket, kamu bilang belum pernah nyoba dan katanya enak. Jadi aku beliin.",
  },
  {
    code: "KADO-04",
    title: "TOP hitam putih",
    icon: "🍫",
    reason: "Waktu aku beliin cokelat, kamu bilang paling suka TOP hitam putih. Jadi aku beliin itu wkwk.",
  },
  {
    code: "KADO-05",
    title: "Samyang",
    icon: "🌶️",
    reason: "Waktu itu kamu mau nyoba tapi sungkan. Jadi sekarang aku beliin wkwk.",
  },
];
export const galleryItems = [
  { title: "Hari yang terasa ringan", date: "Sebuah sore yang hangat", tone: "sunset" },
  { title: "Langit biru kita", date: "Momen kecil, cerita panjang", tone: "sky" },
  { title: "Jalan pulang", date: "Aku masih ingat senyummu", tone: "garden" },
  { title: "Hal sederhana", date: "Yang selalu ingin kuingat", tone: "flower" },
];

export const photoFrames = [
  { id: "cloud", label: "Awan biru", icon: "☁", color: "#8fc9e8" },
  { id: "daisy", label: "Daisy", icon: "✿", color: "#f2b9c3" },
  { id: "heart", label: "Stempel hati", icon: "♡", color: "#dd8fa1" },
  { id: "film", label: "Film klasik", icon: "▥", color: "#45596a" },
  { id: "postcard", label: "Kartu pos", icon: "✉", color: "#d8b87d" },
  { id: "sparkle", label: "Bintang", icon: "✦", color: "#9aabd9" },
] as const;

export const photoFilters = [
  { id: "original", label: "Asli", css: "none", swatch: "linear-gradient(135deg,#b4dcee,#efcfb8)" },
  { id: "soft", label: "Soft blue", css: "brightness(1.08) saturate(.78) contrast(.96)", swatch: "linear-gradient(135deg,#d4ebf8,#e8e2ee)" },
  { id: "warm", label: "Hangat", css: "sepia(.2) saturate(1.2) brightness(1.03)", swatch: "linear-gradient(135deg,#efc68e,#bd8069)" },
  { id: "film", label: "Film", css: "contrast(1.13) saturate(.77) sepia(.12)", swatch: "linear-gradient(135deg,#687d80,#d0b590)" },
  { id: "dream", label: "Dreamy", css: "brightness(1.12) saturate(.88) hue-rotate(8deg)", swatch: "linear-gradient(135deg,#c1d5f2,#f3cede)" },
  { id: "mono", label: "Hitam putih", css: "grayscale(1) contrast(1.05)", swatch: "linear-gradient(135deg,#414a51,#dce0df)" },
] as const;

