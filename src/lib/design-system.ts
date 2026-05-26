import type { LucideIcon } from "lucide-react";

export const premiumColors = [
  { name: "Cream", value: "#f7f1eb" },
  { name: "Warm Sand", value: "#efe4d9" },
  { name: "Soft Lavender", value: "#eee3ff" },
  { name: "Study Purple", value: "#7c5cff" },
  { name: "Pastel Blue", value: "#dbeafe" },
  { name: "Focus Green", value: "#54c98b" },
  { name: "Ink", value: "#191514" },
];

export const premiumGradients = [
  "linear-gradient(135deg, #fffaf5 0%, #efe4d9 48%, #e8ddff 100%)",
  "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.95), transparent 32%), linear-gradient(135deg, #f2e5d8, #dfcfc1)",
  "linear-gradient(135deg, rgba(255,255,255,0.72), rgba(255,255,255,0.42))",
];

export const spacingScale = [
  ["2xs", "0.25rem"],
  ["xs", "0.5rem"],
  ["sm", "0.75rem"],
  ["md", "1rem"],
  ["lg", "1.5rem"],
  ["xl", "2rem"],
  ["2xl", "3rem"],
  ["3xl", "4rem"],
] as const;

export const typographyScale = [
  { token: "Hero", className: "text-5xl font-semibold tracking-normal", use: "Emotional greeting / splash" },
  { token: "Title", className: "text-3xl font-semibold tracking-normal", use: "Screen title" },
  { token: "Panel", className: "text-xl font-semibold", use: "Premium card header" },
  { token: "Body", className: "text-base leading-7", use: "Readable study text" },
  { token: "Caption", className: "text-sm text-muted-foreground", use: "Metadata and hints" },
];

export const avatarStates = [
  "idle",
  "listening",
  "speaking",
  "thinking",
  "celebrating",
  "correcting",
  "focus",
  "sleepy",
] as const;

export type AvatarState = (typeof avatarStates)[number];

export interface DesignSystemNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const motionPresets = {
  softEnter: {
    initial: { opacity: 0, y: 16, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
  breathing: {
    animate: { y: [0, -7, 0], scale: [1, 1.01, 1] },
    transition: { duration: 4.4, repeat: Infinity, ease: "easeInOut" },
  },
  hoverLift: "transition-transform duration-300 hover:-translate-y-1",
};
