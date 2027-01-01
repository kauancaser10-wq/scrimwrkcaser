export const SITE_COLOR_KEY = "scrimwrkcaser-site-color";

export const SITE_COLORS = [
  {
    id: "blue",
    name: "Azul original",
    description: "Botões e foco em azul, com o fundo escuro azul-grafite original.",
    primary: "oklch(0.623 0.188 259.8)",
    sideBlue: "oklch(0.754 0.139 232.7)",
    background: "oklch(0.163 0.014 264.1)",
    card: "oklch(0.213 0.021 264)",
    cardHover: "oklch(0.248 0.03 264.9)",
    border: "oklch(0.305 0.037 262.9)",
    mutedForeground: "oklch(0.685 0.041 259.3)",
  },
  {
    id: "violet",
    name: "Violeta",
    description: "Botões violetas, fundo ameixa escuro e cartões coordenados.",
    primary: "oklch(0.56 0.22 293)",
    sideBlue: "oklch(0.74 0.15 292)",
    background: "oklch(0.163 0.018 293)",
    card: "oklch(0.213 0.026 293)",
    cardHover: "oklch(0.248 0.038 293)",
    border: "oklch(0.305 0.04 293)",
    mutedForeground: "oklch(0.685 0.045 293)",
  },
  {
    id: "emerald",
    name: "Esmeralda",
    description: "Botões esmeralda, fundo verde-petróleo e cartões coordenados.",
    primary: "oklch(0.56 0.16 160)",
    sideBlue: "oklch(0.75 0.13 163)",
    background: "oklch(0.163 0.016 165)",
    card: "oklch(0.213 0.024 165)",
    cardHover: "oklch(0.248 0.034 165)",
    border: "oklch(0.305 0.038 165)",
    mutedForeground: "oklch(0.685 0.042 165)",
  },
  {
    id: "rose",
    name: "Rosa",
    description: "Botões rosa, fundo ameixa escuro e cartões coordenados.",
    primary: "oklch(0.56 0.2 350)",
    sideBlue: "oklch(0.75 0.14 350)",
    background: "oklch(0.163 0.018 350)",
    card: "oklch(0.213 0.026 350)",
    cardHover: "oklch(0.248 0.038 350)",
    border: "oklch(0.305 0.04 350)",
    mutedForeground: "oklch(0.685 0.045 350)",
  },
  {
    id: "amber",
    name: "Âmbar",
    description: "Botões dourados, fundo grafite quente e cartões coordenados.",
    primary: "oklch(0.57 0.15 70)",
    sideBlue: "oklch(0.78 0.13 75)",
    background: "oklch(0.163 0.014 75)",
    card: "oklch(0.213 0.021 75)",
    cardHover: "oklch(0.248 0.03 75)",
    border: "oklch(0.305 0.037 75)",
    mutedForeground: "oklch(0.685 0.041 75)",
  },
] as const;

export type SiteColorId = (typeof SITE_COLORS)[number]["id"];

function colorProperties(color: (typeof SITE_COLORS)[number]): Record<string, string> {
  return {
    "--primary": color.primary,
    "--ring": color.primary,
    "--side-blue": color.sideBlue,
    "--background": color.background,
    "--card": color.card,
    "--card-hover": color.cardHover,
    "--border": color.border,
    "--input": color.border,
    "--muted-foreground": color.mutedForeground,
  };
}

const colorPropertiesById = Object.fromEntries(
  SITE_COLORS.map((color) => [color.id, colorProperties(color)]),
);

export const SITE_COLOR_INIT_SCRIPT = `try {
  const themes = ${JSON.stringify(colorPropertiesById)};
  const selected = localStorage.getItem(${JSON.stringify(SITE_COLOR_KEY)});
  const properties = themes[selected] || themes.blue;
  for (const [property, value] of Object.entries(properties)) {
    document.documentElement.style.setProperty(property, value);
  }
} catch {}`;

export function isSiteColorId(value: string): value is SiteColorId {
  return SITE_COLORS.some((color) => color.id === value);
}

export function readSiteColor(): SiteColorId {
  if (typeof window === "undefined") return "blue";
  const stored = window.localStorage.getItem(SITE_COLOR_KEY);
  return stored && isSiteColorId(stored) ? stored : "blue";
}

export function applySiteColor(id: SiteColorId) {
  if (typeof document === "undefined") return;
  const color = SITE_COLORS.find((entry) => entry.id === id);
  if (!color) return;
  for (const [property, value] of Object.entries(colorProperties(color))) {
    document.documentElement.style.setProperty(property, value);
  }
}
