export type WordType = "adjective" | "noun" | "verb";

export interface WordChip {
  id: string;
  text: string;
  type: WordType;
  rarity: number; // 1 to 5
  maxUses: number; // 星1~2:1, 星3~4:2, 星5:3
  currentUses: number; // 残り使用回数
}

export interface ComboEffect {
  hasCombo: boolean;
  comboName: string;
  description: string;
  statBonus: "attack_up_10" | "attack_up_20" | "speed_down_10" | "hp_heal_20" | "crit_up_15" | "none";
}

export interface CraftResponse {
  attribute: "火" | "水" | "風" | "熱" | "氷" | "光" | "闇";
  damageMultiplier: number;
  range: "単体" | "範囲" | "全体";
  effectType: string;
  comboEffect: ComboEffect;
  logText: string;
}

export interface LogEntry {
  id: string;
  text: string;
  type: "player" | "enemy" | "system" | "combo";
}
