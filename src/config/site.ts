export const siteConfig = {
  appTitle: "Haloh halohhhhh cayangcuuuu",
  senderName: "Gideon Raymond Tan",
  recipientName: "Stella Angelina Susanto",
  theme: {
    background: "#eff8ff",
    surface: "#ffffff",
    surfaceSoft: "#e3f2fc",
    primary: "#79bde7",
    primaryStrong: "#398bbd",
    text: "#24445b",
    muted: "#7891a3",
    border: "#d7e9f4",
    accent: "#f2a9b9",
    accentSoft: "#fff0f3",
    butter: "#f5d88d",
  },
} as const;

export type SiteConfig = typeof siteConfig;
