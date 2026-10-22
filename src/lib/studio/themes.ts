export type StudioTheme = "sketchbook" | "lavender" | "ink" | "forest" | "rosewood" | "amber";

export const THEMES: { id: StudioTheme; name: string; description: string; canvas: string; accent: string }[] = [
  { id: "sketchbook", name: "Midnight Sketchbook", description: "Graphite pages · warm ivory ink", canvas: "#17191d", accent: "#d4b98e" },
  { id: "lavender", name: "Night Lavender", description: "Warm charcoal · soft lavender", canvas: "#211d2a", accent: "#c8adf6" },
  { id: "ink", name: "Moonlit Ink", description: "Blue grey · periwinkle", canvas: "#1c232e", accent: "#aebefa" },
  { id: "forest", name: "Forest Afterhours", description: "Deep green · sage", canvas: "#1c2724", accent: "#b6d5ad" },
  { id: "rosewood", name: "Rosewood", description: "Brown plum · dusty rose", canvas: "#2a2025", accent: "#e6b2c0" },
  { id: "amber", name: "Graphite & Amber", description: "Soft graphite · warm amber", canvas: "#25231f", accent: "#e8c281" },
];

export const themeById = (id?: string) => THEMES.find((theme) => theme.id === id) ?? THEMES[0];
