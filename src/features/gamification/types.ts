export interface UnlockableCosmetic {
  id: string;
  label: string;
  category: "outfit" | "accessory" | "room" | "palette";
  requirement: {
    metric: "xp" | "streak" | "mastery" | "sessions";
    value: number;
  };
}

export interface RewardEvent {
  id: string;
  title: string;
  xp: number;
  cosmeticId?: string;
  avatarLine: string;
}

