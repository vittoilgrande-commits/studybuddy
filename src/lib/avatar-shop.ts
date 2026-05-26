import type { BillingPlanId } from "@/lib/billing/plans";

export type CosmeticCategory = "outfit" | "accessory" | "room" | "palette";

export type UnlockRule =
  | { type: "free" }
  | { type: "xp"; xp: number }
  | { type: "plan"; plan: Exclude<BillingPlanId, "trial"> }
  | { type: "xp_or_plan"; xp: number; plan: Exclude<BillingPlanId, "trial"> };

export interface CosmeticItem {
  id: string;
  category: CosmeticCategory;
  label: string;
  color?: string;
  gradient?: string;
  accent?: string;
  rule: UnlockRule;
}

const planRank: Record<BillingPlanId, number> = {
  trial: 0,
  monthly: 1,
  quarterly: 2,
  annual: 3,
};

export const outfitItems: CosmeticItem[] = [
  { id: "cream-hoodie", category: "outfit", label: "Cream", color: "#d9c1a7", rule: { type: "free" } },
  { id: "olive-hoodie", category: "outfit", label: "Olive", color: "#5c6048", rule: { type: "free" } },
  { id: "black-hoodie", category: "outfit", label: "Noir", color: "#2c2d2f", rule: { type: "xp", xp: 180 } },
  { id: "white-hoodie", category: "outfit", label: "White", color: "#f1eee8", rule: { type: "xp", xp: 260 } },
  { id: "denim-jacket", category: "outfit", label: "Denim", color: "#8f9fb0", rule: { type: "plan", plan: "monthly" } },
  { id: "lavender-hoodie", category: "outfit", label: "Lavender", color: "#7f5ee8", rule: { type: "plan", plan: "quarterly" } },
  { id: "black-jacket", category: "outfit", label: "Founder", color: "#111111", rule: { type: "plan", plan: "annual" } },
];

export const accessoryItems: CosmeticItem[] = [
  { id: "none", category: "accessory", label: "Pulito", rule: { type: "free" } },
  { id: "glasses", category: "accessory", label: "Occhiali", rule: { type: "free" } },
  { id: "book", category: "accessory", label: "Libro", rule: { type: "xp", xp: 120 } },
  { id: "headphones", category: "accessory", label: "Cuffie", rule: { type: "xp_or_plan", xp: 220, plan: "monthly" } },
  { id: "cap", category: "accessory", label: "Cap", rule: { type: "xp", xp: 340 } },
  { id: "laptop", category: "accessory", label: "Laptop", rule: { type: "plan", plan: "quarterly" } },
  { id: "potion", category: "accessory", label: "Lab kit", rule: { type: "plan", plan: "annual" } },
];

export const roomItems: CosmeticItem[] = [
  {
    id: "warm-studio",
    category: "room",
    label: "Studio caldo",
    gradient: "radial-gradient(circle at 22% 18%, rgba(255,244,224,0.95), transparent 32%), linear-gradient(135deg, #d9b18d, #8e6a55)",
    accent: "#f0c28e",
    rule: { type: "free" },
  },
  {
    id: "minimal-desk",
    category: "room",
    label: "Minimal desk",
    gradient: "radial-gradient(circle at 70% 20%, rgba(255,255,255,0.92), transparent 30%), linear-gradient(135deg, #efece6, #a7b0b8)",
    accent: "#d7dce1",
    rule: { type: "free" },
  },
  {
    id: "scandinavian",
    category: "room",
    label: "Scandinavian",
    gradient: "radial-gradient(circle at 50% 18%, rgba(255,255,255,0.92), transparent 31%), linear-gradient(135deg, #f1dfca, #b98566)",
    accent: "#d9ad7f",
    rule: { type: "plan", plan: "monthly" },
  },
  {
    id: "library",
    category: "room",
    label: "Libreria",
    gradient: "radial-gradient(circle at 22% 24%, rgba(255,218,151,0.74), transparent 28%), linear-gradient(135deg, #7c5238, #2d221f)",
    accent: "#9a6a43",
    rule: { type: "xp", xp: 420 },
  },
  {
    id: "nature-view",
    category: "room",
    label: "Nature view",
    gradient: "radial-gradient(circle at 72% 18%, rgba(220,255,223,0.82), transparent 28%), linear-gradient(135deg, #d8e7d3, #668b73)",
    accent: "#7da985",
    rule: { type: "xp_or_plan", xp: 520, plan: "monthly" },
  },
  {
    id: "starry-night",
    category: "room",
    label: "Notte stellata",
    gradient: "radial-gradient(circle at 72% 18%, rgba(167,143,255,0.44), transparent 28%), linear-gradient(135deg, #1f243a, #0f1021)",
    accent: "#7c5cff",
    rule: { type: "plan", plan: "quarterly" },
  },
];

export const paletteItems: CosmeticItem[] = [
  { id: "cream", category: "palette", label: "Cream", color: "#d9c1a7", rule: { type: "free" } },
  { id: "charcoal", category: "palette", label: "Charcoal", color: "#2f2f32", rule: { type: "xp", xp: 160 } },
  { id: "olive", category: "palette", label: "Olive", color: "#69705b", rule: { type: "free" } },
  { id: "navy", category: "palette", label: "Navy", color: "#1f2937", rule: { type: "xp", xp: 260 } },
  { id: "purple", category: "palette", label: "Purple", color: "#7c5cff", rule: { type: "plan", plan: "monthly" } },
  { id: "sand", category: "palette", label: "Sand", color: "#e8dfd6", rule: { type: "free" } },
  { id: "aurora", category: "palette", label: "Aurora", color: "#54c98b", rule: { type: "plan", plan: "annual" } },
];

export const cosmeticCatalog = [...outfitItems, ...accessoryItems, ...roomItems, ...paletteItems];

export function canUseCosmetic(item: CosmeticItem, planId: BillingPlanId, xp: number) {
  switch (item.rule.type) {
    case "free":
      return true;
    case "xp":
      return xp >= item.rule.xp;
    case "plan":
      return planRank[planId] >= planRank[item.rule.plan];
    case "xp_or_plan":
      return xp >= item.rule.xp || planRank[planId] >= planRank[item.rule.plan];
  }
}

export function unlockLabel(item: CosmeticItem) {
  switch (item.rule.type) {
    case "free":
      return "Incluso";
    case "xp":
      return `${item.rule.xp} XP`;
    case "plan":
      return planLabel(item.rule.plan);
    case "xp_or_plan":
      return `${item.rule.xp} XP o ${planLabel(item.rule.plan)}`;
  }
}

export function findCosmetic(category: CosmeticCategory, id: string) {
  return cosmeticCatalog.find((item) => item.category === category && item.id === id) ?? null;
}

function planLabel(plan: Exclude<BillingPlanId, "trial">) {
  if (plan === "monthly") return "Mensile+";
  if (plan === "quarterly") return "3 mesi+";
  return "Annuale";
}
