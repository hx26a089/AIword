import { WordChip } from "./types";

// ヘルパー：レアリティに応じた最大使用可能な回数の設定
const getMaxUses = (rarity: number): number => {
  if (rarity <= 2) return 1;
  if (rarity <= 4) return 2;
  return 3;
};

// 形容詞リスト（25種類）
export const ADJECTIVES_POOL: Omit<WordChip, "id" | "currentUses">[] = [
  { text: "激しい", type: "adjective", rarity: 3, maxUses: getMaxUses(3) },
  { text: "冷酷な", type: "adjective", rarity: 4, maxUses: getMaxUses(4) },
  { text: "輝かしい", type: "adjective", rarity: 5, maxUses: getMaxUses(5) },
  { text: "暗黒の", type: "adjective", rarity: 5, maxUses: getMaxUses(5) },
  { text: "ぬるぬるした", type: "adjective", rarity: 1, maxUses: getMaxUses(1) },
  { text: "疾風の", type: "adjective", rarity: 4, maxUses: getMaxUses(4) },
  { text: "焦げ付く", type: "adjective", rarity: 3, maxUses: getMaxUses(3) },
  { text: "凍える", type: "adjective", rarity: 4, maxUses: getMaxUses(4) },
  { text: "破滅的な", type: "adjective", rarity: 5, maxUses: getMaxUses(5) },
  { text: "安価な", type: "adjective", rarity: 1, maxUses: getMaxUses(1) },
  { text: "伝説の", type: "adjective", rarity: 5, maxUses: getMaxUses(5) },
  { text: "湿った", type: "adjective", rarity: 2, maxUses: getMaxUses(2) },
  { text: "怪しい", type: "adjective", rarity: 2, maxUses: getMaxUses(2) },
  { text: "超高速の", type: "adjective", rarity: 4, maxUses: getMaxUses(4) },
  { text: "巨大な", type: "adjective", rarity: 3, maxUses: getMaxUses(3) },
  { text: "神聖な", type: "adjective", rarity: 5, maxUses: getMaxUses(5) },
  { text: "呪われた", type: "adjective", rarity: 4, maxUses: getMaxUses(4) },
  { text: "ピチピチな", type: "adjective", rarity: 2, maxUses: getMaxUses(2) },
  { text: "爆発する", type: "adjective", rarity: 4, maxUses: getMaxUses(4) },
  { text: "深遠なる", type: "adjective", rarity: 4, maxUses: getMaxUses(4) },
  { text: "黄金に輝く", type: "adjective", rarity: 5, maxUses: getMaxUses(5) },
  { text: "ボロボロな", type: "adjective", rarity: 1, maxUses: getMaxUses(1) },
  { text: "魅惑の", type: "adjective", rarity: 3, maxUses: getMaxUses(3) },
  { text: "鋭利な", type: "adjective", rarity: 3, maxUses: getMaxUses(3) },
  { text: "不可視の", type: "adjective", rarity: 4, maxUses: getMaxUses(4) },
];

// 名詞リスト（25種類）
export const NOUNS_POOL: Omit<WordChip, "id" | "currentUses">[] = [
  { text: "ピザ", type: "noun", rarity: 2, maxUses: getMaxUses(2) },
  { text: "剣", type: "noun", rarity: 3, maxUses: getMaxUses(3) },
  { text: "ドラゴン", type: "noun", rarity: 5, maxUses: getMaxUses(5) },
  { text: "サラリーマン", type: "noun", rarity: 1, maxUses: getMaxUses(1) },
  { text: "水流", type: "noun", rarity: 3, maxUses: getMaxUses(3) },
  { text: "嵐", type: "noun", rarity: 4, maxUses: getMaxUses(4) },
  { text: "太陽", type: "noun", rarity: 5, maxUses: getMaxUses(5) },
  { text: "深淵", type: "noun", rarity: 5, maxUses: getMaxUses(5) },
  { text: "氷河", type: "noun", rarity: 4, maxUses: getMaxUses(4) },
  { text: "バナナ", type: "noun", rarity: 1, maxUses: getMaxUses(1) },
  { text: "魔道書", type: "noun", rarity: 4, maxUses: getMaxUses(4) },
  { text: "盾", type: "noun", rarity: 3, maxUses: getMaxUses(3) },
  { text: "天使", type: "noun", rarity: 5, maxUses: getMaxUses(5) },
  { text: "死神", type: "noun", rarity: 5, maxUses: getMaxUses(5) },
  { text: "うさぎ", type: "noun", rarity: 2, maxUses: getMaxUses(2) },
  { text: "電撃", type: "noun", rarity: 3, maxUses: getMaxUses(3) },
  { text: "ポーション", type: "noun", rarity: 3, maxUses: getMaxUses(3) },
  { text: "おにぎり", type: "noun", rarity: 2, maxUses: getMaxUses(2) },
  { text: "隕石", type: "noun", rarity: 5, maxUses: getMaxUses(5) },
  { text: "ネコ", type: "noun", rarity: 3, maxUses: getMaxUses(3) },
  { text: "聖水", type: "noun", rarity: 4, maxUses: getMaxUses(4) },
  { text: "生ゴミ", type: "noun", rarity: 1, maxUses: getMaxUses(1) },
  { text: "カレー", type: "noun", rarity: 2, maxUses: getMaxUses(2) },
  { text: "魔王", type: "noun", rarity: 5, maxUses: getMaxUses(5) },
  { text: "歯車", type: "noun", rarity: 2, maxUses: getMaxUses(2) },
];

// 動詞リスト（25種類）
export const VERBS_POOL: Omit<WordChip, "id" | "currentUses">[] = [
  { text: "投げる", type: "verb", rarity: 2, maxUses: getMaxUses(2) },
  { text: "斬る", type: "verb", rarity: 3, maxUses: getMaxUses(3) },
  { text: "召喚する", type: "verb", rarity: 5, maxUses: getMaxUses(5) },
  { text: "食べる", type: "verb", rarity: 2, maxUses: getMaxUses(2) },
  { text: "撃ち出す", type: "verb", rarity: 3, maxUses: getMaxUses(3) },
  { text: "降らせる", type: "verb", rarity: 4, maxUses: getMaxUses(4) },
  { text: "照らす", type: "verb", rarity: 4, maxUses: getMaxUses(4) },
  { text: "飲み込む", type: "verb", rarity: 5, maxUses: getMaxUses(5) },
  { text: "凍らせる", type: "verb", rarity: 4, maxUses: getMaxUses(4) },
  { text: "謝罪する", type: "verb", rarity: 1, maxUses: getMaxUses(1) },
  { text: "破壊する", type: "verb", rarity: 5, maxUses: getMaxUses(5) },
  { text: "祈る", type: "verb", rarity: 3, maxUses: getMaxUses(3) },
  { text: "癒やす", type: "verb", rarity: 4, maxUses: getMaxUses(4) },
  { text: "這い寄る", type: "verb", rarity: 3, maxUses: getMaxUses(3) },
  { text: "爆破する", type: "verb", rarity: 4, maxUses: getMaxUses(4) },
  { text: "殴る", type: "verb", rarity: 2, maxUses: getMaxUses(2) },
  { text: "契約する", type: "verb", rarity: 4, maxUses: getMaxUses(4) },
  { text: "創造する", type: "verb", rarity: 5, maxUses: getMaxUses(5) },
  { text: "叩きつける", type: "verb", rarity: 3, maxUses: getMaxUses(3) },
  { text: "転がす", type: "verb", rarity: 1, maxUses: getMaxUses(1) },
  { text: "消滅させる", type: "verb", rarity: 5, maxUses: getMaxUses(5) },
  { text: "愛でる", type: "verb", rarity: 3, maxUses: getMaxUses(3) },
  { text: "ブーストする", type: "verb", rarity: 4, maxUses: getMaxUses(4) },
  { text: "散布する", type: "verb", rarity: 2, maxUses: getMaxUses(2) },
  { text: "刺す", type: "verb", rarity: 2, maxUses: getMaxUses(2) },
];

// 単語を生成するヘルパー
// レアリティ廃止＆すべて一度きりの消費用に耐久度を1に固定
export const createWordChip = (data: Omit<WordChip, "id" | "currentUses">, customIdSuffix?: string): WordChip => {
  const id = `${data.type}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}` + (customIdSuffix ? `_${customIdSuffix}` : "");
  return {
    ...data,
    id,
    rarity: 1,
    maxUses: 1,
    currentUses: 1,
  };
};

// 1. デフォルトのおすすめデッキ 30枚
export const getDefaultDeck = (): WordChip[] => {
  // 3つの系統から10枚ずつ選出
  const selectRandom = (pool: Omit<WordChip, "id" | "currentUses">[], count: number, type: string): WordChip[] => {
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count).map((item, idx) => createWordChip(item, `${type}_init_${idx}`));
  };

  return [
    ...selectRandom(ADJECTIVES_POOL, 10, "adj"),
    ...selectRandom(NOUNS_POOL, 10, "noun"),
    ...selectRandom(VERBS_POOL, 10, "verb"),
  ];
};
