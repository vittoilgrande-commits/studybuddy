import type { PersonaKey } from "@/lib/personas";

export type AvatarAccessory = "headphones" | "glasses" | "cap" | "book" | "laptop" | "potion";

export interface AvatarLook {
  skin: string;
  hair: string;
  hoodie: string;
  accent: string;
  accessory: AvatarAccessory;
  deskItem: AvatarAccessory;
  background: string;
  portrait: string;
  card: string;
  hero: string;
}

export const avatarLooks: Record<PersonaKey, AvatarLook> = {
  "sensei-sever": {
    skin: "#f2c79d",
    hair: "#20212a",
    hoodie: "#2f3545",
    accent: "#ff5a5f",
    accessory: "glasses",
    deskItem: "book",
    background: "from-slate-950 via-red-950 to-slate-900",
    portrait: "/avatars/rigorous-portrait.png",
    card: "/avatars/rigorous-card.png",
    hero: "/avatars/rigorous-hero.png",
  },
  "senpai-calm": {
    skin: "#b87955",
    hair: "#3b241f",
    hoodie: "#c9b8ff",
    accent: "#ff7aa8",
    accessory: "headphones",
    deskItem: "book",
    background: "from-sky-950 via-emerald-950 to-slate-900",
    portrait: "/avatars/calm-portrait.png",
    card: "/avatars/calm-card.png",
    hero: "/avatars/calm-hero.png",
  },
  "rival-energetic": {
    skin: "#ffd7aa",
    hair: "#ffd25d",
    hoodie: "#d9472f",
    accent: "#2563eb",
    accessory: "cap",
    deskItem: "laptop",
    background: "from-orange-950 via-fuchsia-950 to-slate-900",
    portrait: "/avatars/energetic-portrait.png",
    card: "/avatars/energetic-card.png",
    hero: "/avatars/energetic-hero.png",
  },
  "prof-detail": {
    skin: "#efc6a7",
    hair: "#0f766e",
    hoodie: "#f2c6a5",
    accent: "#6366f1",
    accessory: "glasses",
    deskItem: "potion",
    background: "from-indigo-950 via-teal-950 to-slate-900",
    portrait: "/avatars/detail-portrait.png",
    card: "/avatars/detail-card.png",
    hero: "/avatars/detail-hero.png",
  },
  motivator: {
    skin: "#f1c6a2",
    hair: "#5b341f",
    hoodie: "#16a34a",
    accent: "#facc15",
    accessory: "headphones",
    deskItem: "book",
    background: "from-teal-950 via-amber-950 to-slate-900",
    portrait: "/avatars/motivator-portrait.png",
    card: "/avatars/motivator-card.png",
    hero: "/avatars/motivator-hero.png",
  },
};

export function getAvatarLook(key: string | null | undefined) {
  return avatarLooks[(key as PersonaKey) ?? "senpai-calm"] ?? avatarLooks["senpai-calm"];
}
