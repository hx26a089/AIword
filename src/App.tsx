import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  Play, 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  Layers, 
  Sword, 
  Heart, 
  Clock, 
  BookOpen, 
  Shuffle, 
  User, 
  Cpu, 
  Skull, 
  Award,
  AlertCircle
} from "lucide-react";
import { WordChip, WordType, CraftResponse, LogEntry } from "./types";
import { 
  ADJECTIVES_POOL, 
  NOUNS_POOL, 
  VERBS_POOL, 
  createWordChip, 
  getDefaultDeck 
} from "./data";

// 敵モンスターのマスター定義
interface Enemy {
  name: string;
  maxHp: number;
  hp: number;
  description: string;
  attackPower: number;
  imageColor: string;
  borderColor: string;
}

const ENEMIES_POOL: Enemy[] = [
  {
    name: "未定義バグ「ヌルポインター」",
    maxHp: 200,
    hp: 200,
    description: "あらゆる定義を虚無へ還元する、すばしっこいバグ生物。属性の隙を突きやすいが、分裂耐久が強化された！",
    attackPower: 11,
    imageColor: "from-purple-800 to-indigo-900",
    borderColor: "border-purple-500",
  },
  {
    name: "プロンプト破壊獣「アグロ・エラー」",
    maxHp: 320,
    hp: 320,
    description: "過剰な出力エネルギーが凝縮された赤い怪物。高い物理演算パワーでプレイヤーをねじ伏せようとする！",
    attackPower: 15,
    imageColor: "from-rose-800 to-orange-950",
    borderColor: "border-rose-500",
  },
  {
    name: "言語世界の巨頭「カオス・オファラ」",
    maxHp: 480,
    hp: 480,
    description: "プロンプト錬成術の失敗によって誕生した、多元世界の意志。究極の7ターン以内に撃破できるか？",
    attackPower: 22,
    imageColor: "from-slate-800 to-emerald-950",
    borderColor: "border-emerald-500",
  }
];

// 高速ローカル判定（遅延ゼロ）エンジン
const computeLocalCraft = (adj: string, noun: string, verb: string): CraftResponse => {
  let attribute: "火" | "水" | "風" | "熱" | "氷" | "光" | "闇" = "熱";
  let effectType = "fire_explosion";
  let hasCombo = false;
  let comboName = "";
  let description = "";
  let statBonus: "attack_up_10" | "attack_up_20" | "speed_down_10" | "hp_heal_20" | "crit_up_15" | "none" = "none";
  let damageMultiplier = 1.25;

  const text = `${adj}${noun}${verb}`;

  // 1. 属性・演出のミリ秒マッチング
  if (text.match(/(激しい|焦げ付く|爆発する|太陽|カレー|ピザ|爆破する|破壊する)/)) {
    attribute = "火";
    effectType = "fire";
    damageMultiplier = 1.6;
  } else if (text.match(/(冷酷な|凍える|氷河|凍らせる)/)) {
    attribute = "氷";
    effectType = "ice";
    damageMultiplier = 1.4;
  } else if (text.match(/(水流|湿った|ピチピチな|聖水|癒やす)/)) {
    attribute = "水";
    effectType = "water";
    damageMultiplier = 1.25;
  } else if (text.match(/(疾風の|嵐|超高速の|投げる|撃ち出す)/)) {
    attribute = "風";
    effectType = "wind";
    damageMultiplier = 1.35;
  } else if (text.match(/(輝かしい|神聖な|黄金に輝く|天使|照らす|祈る)/)) {
    attribute = "光";
    effectType = "light";
    damageMultiplier = 1.5;
  } else if (text.match(/(暗黒の|呪われた|死神|深遠なる|魔王|消滅させる|這い寄る)/)) {
    attribute = "闇";
    effectType = "shadow";
    damageMultiplier = 1.7;
  } else {
    attribute = "熱";
    effectType = "normal";
    damageMultiplier = 1.15;
  }

  // 2. 超高速連想コンボシナジーの適用
  if (text.match(/(激しい|焦げ付く|爆発する|カレー|ピザ)/) && text.match(/(太陽|おにぎり|食べる|爆破する|破壊する)/)) {
    hasCombo = true;
    comboName = "極熱ゴルゴンゾーラ";
    description = "炎と食べ物の熱狂的な衝突！プレイヤーの攻撃力が20%アップする！";
    statBonus = "attack_up_20";
    damageMultiplier += 0.4;
  } else if (text.match(/(聖水|ポーション|水流)/) && text.match(/(癒やす|食べる|祈る)/)) {
    hasCombo = true;
    comboName = "祝福のアルカナ泉";
    description = "清らかな命の水による超回復！プレイヤーのHPが20回復する！";
    statBonus = "hp_heal_20";
    damageMultiplier += 0.2;
  } else if (text.match(/(氷河|凍える|冷酷な)/) && text.match(/(凍らせる|這い寄る)/)) {
    hasCombo = true;
    comboName = "アブソリュート・ゼロ";
    description = "極寒の冷気による絶対凍結！敵の素早さを落とし、攻撃力を10%カット！";
    statBonus = "speed_down_10";
    damageMultiplier += 0.3;
  } else if (text.match(/(剣|鋭利な|斬る|刺す)/)) {
    hasCombo = true;
    comboName = "閃光のディバイド";
    description = "鋭利な刃物による一点切断！会心率が15%アップ！";
    statBonus = "crit_up_15";
    damageMultiplier += 0.4;
  } else {
    // 常に何かしらの面白いローカル連鎖ボーナスを付与してゲーム性を上げる
    hasCombo = true;
    comboName = `${adj.slice(0, 2)}${noun.slice(0, 2)}融合連鎖`;
    description = `「${adj}」と「${noun}」が「${verb}」ことでシンクロを検出！攻撃力が10%アップ！`;
    statBonus = "attack_up_10";
    damageMultiplier += 0.2;
  }

  // 3. ユニークな戦闘発動ログメッセージの生成
  const logTemplates = [
    `「${adj}」のオーラをまとった「${noun}」を電撃的に「${verb}」！周囲一帯が強力な「${attribute}」で爆縮する！`,
    `プレイヤーは${adj}魔力を「${noun}」へと過密注入し、極限の力で「${verb}」！システムコードが悲鳴をあげた！`,
    `神速の構え！${adj}「${noun}」が突如として「${verb}」瞬間に、強大な連携コンボが自動発火した！`
  ];
  const hash = (adj.length * 3 + noun.length * 7 + verb.length * 11) % logTemplates.length;
  const logText = logTemplates[hash];

  return {
    attribute,
    damageMultiplier: parseFloat(damageMultiplier.toFixed(3)),
    range: "単体",
    effectType,
    comboEffect: {
      hasCombo,
      comboName,
      description,
      statBonus
    },
    logText
  };
};

const getWordTypeLabel = (type: WordType): string => {
  if (type === "adjective") return "形容詞";
  if (type === "noun") return "名詞";
  return "動詞";
};

const getTypeColor = (type: WordType): string => {
  if (type === "adjective") {
    return "bg-slate-900 border-sky-400/80 text-sky-200 hover:border-sky-300 hover:shadow-[0_0_15px_rgba(56,189,248,0.4)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]";
  }
  if (type === "noun") {
    return "bg-slate-900 border-amber-400/80 text-amber-200 hover:border-amber-300 hover:shadow-[0_0_15px_rgba(245,158,11,0.45)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]";
  }
  return "bg-slate-900 border-emerald-400/80 text-emerald-200 hover:border-emerald-300 hover:shadow-[0_0_15px_rgba(16,185,129,0.4)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]";
};

const getRarityStar = (rarity: number): string => {
  return ""; // レアリティは廃止されたため空にする
};

export default function App() {
  // 状態管理
  const [phase, setPhase] = useState<"prep" | "battle" | "result">("prep");
  const [currentStage, setCurrentStage] = useState<number>(1); // ダンジョン階層 (1:一面, 2:二面, 3:三面)
  
  // 単語プール
  const [adjPool] = useState<Omit<WordChip, "id" | "currentUses">[]>(ADJECTIVES_POOL);
  const [nounPool] = useState<Omit<WordChip, "id" | "currentUses">[]>(NOUNS_POOL);
  const [verbPool] = useState<Omit<WordChip, "id" | "currentUses">[]>(VERBS_POOL);

  // デッキ構築用選択ステート（各系統10枚）
  const [deck, setDeck] = useState<WordChip[]>([]);
  
  // バトル用ステート
  const [enemy, setEnemy] = useState<Enemy>({ ...ENEMIES_POOL[0] });
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [playerMaxHp] = useState<number>(100);
  const [hand, setHand] = useState<WordChip[]>([]);
  const [battleDeck, setBattleDeck] = useState<WordChip[]>([]); // バトル中の山札
  const [currentTurn, setCurrentTurn] = useState<number>(1);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  // 調合モード ("local": 超高速ローカル判定 [遅延ゼロ] / "ai": リアルタイムAI生成)
  const [craftMode, setCraftMode] = useState<"local" | "ai">("local");
  
  // クラフトスロットにセットしたチップのID
  const [selectedAdj, setSelectedAdj] = useState<WordChip | null>(null);
  const [selectedNoun, setSelectedNoun] = useState<WordChip | null>(null);
  const [selectedVerb, setSelectedVerb] = useState<WordChip | null>(null);

  // コンボ・状態バフ
  const [playerAttackBuff, setPlayerAttackBuff] = useState<number>(0); // 攻撃アップ割合 %
  const [playerCritChance, setPlayerCritChance] = useState<number>(5);  // 会心率 %
  const [activeComboShow, setActiveComboShow] = useState<{name: string; desc: string} | null>(null);

  // アニメーション用
  const [damagePopup, setDamagePopup] = useState<{ amount: number; isCrit: boolean; isHeal?: boolean; isEnemy: boolean } | null>(null);
  const [activeEffect, setActiveEffect] = useState<string | null>(null); // 'fire', 'water', 'wind', 'shadow', 'light', 'ice', 'normal'
  const [flashMessage, setFlashMessage] = useState<string | null>(null);

  // バトル終了ステータス
  const [battleResult, setBattleResult] = useState<"win" | "lose" | "draw">("draw");

  // 戦闘ログ
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // 報酬（勝利時に単語を獲得可能！）
  const [rewards, setRewards] = useState<WordChip[]>([]);
  const [rewardClaimed, setRewardClaimed] = useState<boolean>(false);

  // 起動時の初期化
  useEffect(() => {
    // デフォルトのおすすめデッキを設定
    setDeck(getDefaultDeck());
  }, []);

  // ログ追加ヘルパー
  const addLog = (text: string, type: "player" | "enemy" | "system" | "combo" = "system") => {
    setLogs((prev) => [
      { id: `${Date.now()}_${Math.random()}`, text, type },
      ...prev,
    ]);
  };

  // デッキ自動おすすめ編成（各10枚）
  const handleAutoDeck = () => {
    setDeck(getDefaultDeck());
    showFlash("おすすめデッキを構築しました！");
  };

  // 一時フラッシュメッセージ表示
  const showFlash = (msg: string) => {
    setFlashMessage(msg);
    setTimeout(() => {
      setFlashMessage(null);
    }, 2500);
  };

  // 単語をデッキに追加（手動）
  const handleAddWord = (raw: Omit<WordChip, "id" | "currentUses">) => {
    const list = deck.filter((w) => w.type === raw.type);
    if (list.length >= 10) {
      showFlash(`【${getWordTypeLabel(raw.type)}】は既に10枚設定されています。どれか1枚を削除してください。`);
      return;
    }
    const newChip = createWordChip(raw);
    setDeck((prev) => [...prev, newChip]);
    showFlash(`「${raw.text}」をデッキに加えました。`);
  };

  // 単語をデッキから削除（手動）
  const handleRemoveWord = (id: string) => {
    setDeck((prev) => prev.filter((w) => w.id !== id));
  };

  // デッキが正しいか検証（各系統ちょうど10枚）
  const isValidDeck = () => {
    const adjs = deck.filter((w) => w.type === "adjective").length;
    const nouns = deck.filter((w) => w.type === "noun").length;
    const verbs = deck.filter((w) => w.type === "verb").length;
    return adjs === 10 && nouns === 10 && verbs === 10;
  };

  // バトルの初期化
  const handleStartBattle = (stageNumInput: any = 1) => {
    const stageNum = typeof stageNumInput === "number" ? stageNumInput : 1;
    if (!isValidDeck()) {
      showFlash("デッキの各系統（形容詞・名詞・動詞）をちょうど10枚ずつにしてください。");
      return;
    }

    // ステージ進行度を設定
    setCurrentStage(stageNum);

    // 敵をステージ別プールから順次選出 (一面=0, 二面=1, 三面=2)
    const targetEnemy = { ...ENEMIES_POOL[stageNum - 1] };
    setEnemy(targetEnemy);

    setPlayerHp(playerMaxHp);
    setCurrentTurn(1);
    setLogs([]);
    setSelectedAdj(null);
    setSelectedNoun(null);
    setSelectedVerb(null);
    setActiveComboShow(null);
    setPlayerAttackBuff(0);
    setPlayerCritChance(5);
    setRewardClaimed(false);

    // バトル用山札を生成（レアリティー及び耐久度廃止：すべて一度使ったら（1回限り）消失に変更）
    const bDeck = deck.map((chip) => ({
      ...chip,
      maxUses: 1,
      currentUses: 1,
    }));

    // シャッフル
    const shuffle = (array: WordChip[]) => {
      const arr = [...array];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };

    const adjs = shuffle(bDeck.filter((c) => c.type === "adjective"));
    const nouns = shuffle(bDeck.filter((c) => c.type === "noun"));
    const verbs = shuffle(bDeck.filter((c) => c.type === "verb"));

    // 初期手札を各3枚ずつ（計9枚）
    const initialHand = [
      ...adjs.slice(0, 3),
      ...nouns.slice(0, 3),
      ...verbs.slice(0, 3),
    ];

    // 残りを山札
    const remainingDeck = [
      ...adjs.slice(3),
      ...nouns.slice(3),
      ...verbs.slice(3),
    ];

    setHand(initialHand);
    setBattleDeck(remainingDeck);
    
    setPhase("battle");
    addLog(`【第 ${stageNum} 階層（${stageNum === 1 ? "一面" : stageNum === 2 ? "二面" : "三面／最下層"}）開始】${targetEnemy.name}とのバトルが始まりました！`, "system");
    addLog(`初期手札：形容詞・名詞・動詞をそれぞれ3枚ずつ配布しました。`, "system");
  };

  // ターン開始時の補充処理 (各系統1枚、及び通常攻撃による追加ランダム補充がある場合)
  const drawCardsForNextTurn = (hasExtraRandom: boolean) => {
    setHand((prevHand) => {
      // 補充用の山札と照合してドローする
      let currentDeck = [...battleDeck];
      
      const drawOneOfEach = (): WordChip[] => {
        const drawn: WordChip[] = [];
        
        // 各系統づつ1枚ドローする
        (["adjective", "noun", "verb"] as WordType[]).forEach((type) => {
          const index = currentDeck.findIndex((c) => c.type === type);
          if (index !== -1) {
            drawn.push(currentDeck[index]);
            currentDeck.splice(index, 1);
          } else {
            // もし山札切れの場合、元のデッキ設定等から複製補充（ローグライクにおける無限シャッフル）
            const originalPool = deck.filter((c) => c.type === type);
            if (originalPool.length > 0) {
              const freshChip = {
                ...originalPool[Math.floor(Math.random() * originalPool.length)],
                id: `${type}_infinite_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                maxUses: 1,
                currentUses: 1,
                rarity: 1,
              };
              drawn.push(freshChip);
            }
          }
        });
        return drawn;
      };

      const normalDraws = drawOneOfEach();
      let finalHand = [...prevHand, ...normalDraws];

      // 通常攻撃による追加：いずれかの系統からランダムに1枚生成
      if (hasExtraRandom) {
        const randomType: WordType = (["adjective", "noun", "verb"] as WordType[])[Math.floor(Math.random() * 3)];
        const pools = {
          adjective: ADJECTIVES_POOL,
          noun: NOUNS_POOL,
          verb: VERBS_POOL,
        };
        const selectedPool = pools[randomType];
        const randomData = selectedPool[Math.floor(Math.random() * selectedPool.length)];
        const extraChip = createWordChip(randomData, "extra_normal");
        finalHand.push(extraChip);
        
        // 追加補充ログをタイムラグ後に書き込むため別途処理
        setTimeout(() => {
          addLog(`通常攻撃ボーナス：手札に「${extraChip.text} (${getWordTypeLabel(extraChip.type)})」がランダム生成されました！`, "system");
        }, 50).toString();
      }

      setBattleDeck(currentDeck);
      return finalHand;
    });
  };

  // カードを選択・解除する
  const toggleSelectHand = (chip: WordChip) => {
    if (chip.type === "adjective") {
      setSelectedAdj((prev) => (prev?.id === chip.id ? null : chip));
    } else if (chip.type === "noun") {
      setSelectedNoun((prev) => (prev?.id === chip.id ? null : chip));
    } else if (chip.type === "verb") {
      setSelectedVerb((prev) => (prev?.id === chip.id ? null : chip));
    }
  };

  // 使用したチップを手札から消費してスロットをリセットする
  const consumeUsedChips = () => {
    const idsToConsume = new Set<string>();
    if (selectedAdj) idsToConsume.add(selectedAdj.id);
    if (selectedNoun) idsToConsume.add(selectedNoun.id);
    if (selectedVerb) idsToConsume.add(selectedVerb.id);

    setHand((prev) => prev.filter((c) => !idsToConsume.has(c.id)));
    setSelectedAdj(null);
    setSelectedNoun(null);
    setSelectedVerb(null);
    setIsAiLoading(false);
  };

  // アピール演出エフェクト発火
  const triggerEffect = (effect: string) => {
    setActiveEffect(effect);
    setTimeout(() => {
      setActiveEffect(null);
    }, 1200);
  };

  // ポップアップ式ダメージアニメーション
  const animateDamage = (amount: number, isCrit: boolean, isHeal: boolean = false, isEnemy: boolean = true) => {
    setDamagePopup({ amount, isCrit, isHeal, isEnemy });
    setTimeout(() => {
      setDamagePopup(null);
    }, 1250);
  };

  // 敵のターン行動
  const handleEnemyAction = (currentEnemyHp: number, isAfterNormalAttack: boolean) => {
    if (currentEnemyHp <= 0) return;

    // ターン制限チェック（7ターン超でもし生きてたら引き分けにする仕様：カオス・オファラのみ。他は緩くしてもOKですが、ゲーム設計上全ステージ7ターン生存でも引き分けにするとスリリング）
    if (currentTurn >= 7) {
      addLog(`【TIME LIMIT OVER】7ターンが経過しました！制限時間内にシステムコードを崩壊させられませんでした。`, "system");
      handleBattleOver("draw");
      return;
    }

    // 敵の属性や特徴に沿ってアクション攻撃
    let attackText = `敵「${enemy.name}」の攻撃！`;
    let damage = enemy.attackPower + Math.floor(Math.random() * 5) - 2;
    damage = Math.max(1, damage);

    addLog(`${attackText} ${damage} の物理演算ダメージを受けた！`, "enemy");

    const nextPlayerHp = Math.max(0, playerHp - damage);
    setPlayerHp(nextPlayerHp);

    // プレイヤーが受けるダメージ演出
    animateDamage(damage, false, false, false);
    triggerEffect("normal");

    if (nextPlayerHp <= 0) {
      addLog(`プレイヤーのシステム整合性が限界に達しました。バトル敗北...`, "system");
      setTimeout(() => handleBattleOver("lose"), 1200);
    } else {
      // 次のターンへ移行
      setCurrentTurn((prev) => prev + 1);
      drawCardsForNextTurn(isAfterNormalAttack);
    }
  };

  // 通常攻撃の発動
  const handleNormalAttack = () => {
    if (isAiLoading) return;

    addLog(`プレイヤーの通常攻撃！無駄のない素早い一撃が入る。`, "player");
    
    // エフェクト発動
    triggerEffect("normal");

    // ダメージ計算（微小）
    const baseDamage = 10;
    const finalDamage = Math.floor(baseDamage * (1 + playerAttackBuff / 100));
    
    animateDamage(finalDamage, false, false, true);

    const nextEnemyHp = Math.max(0, enemy.hp - finalDamage);
    setEnemy((prev) => ({ ...prev, hp: nextEnemyHp }));

    // 敵死亡判定 or 次の行動へ
    if (nextEnemyHp <= 0) {
      setTimeout(() => handleBattleOver("win"), 1200);
    } else {
      // 敵が反撃
      setTimeout(() => handleEnemyAction(nextEnemyHp, true), 1200);
    }
  };

  // スキルクラフト(AI生成)の発動
  const handleCraftAttack = async () => {
    if (isAiLoading || !selectedAdj || !selectedNoun || !selectedVerb) return;

    setIsAiLoading(true);
    if (craftMode === "local") {
      addLog(`【高速調合エンジン】プロンプト解析中...「${selectedAdj.text}」＋「${selectedNoun.text}」＋「${selectedVerb.text}」`, "player");
    } else {
      addLog(`【LLMリアル解析】AIが意味をディープラーニング中... (約3秒)`, "player");
    }

    try {
      let craftData: CraftResponse;

      if (craftMode === "local") {
        // 超高速ローカル判定：400msの演出待機のみでレスポンス
        await new Promise((resolve) => setTimeout(resolve, 400));
        craftData = computeLocalCraft(selectedAdj.text, selectedNoun.text, selectedVerb.text);
      } else {
        // サーバーAPIに調合データを送信
        const response = await fetch("/api/craft", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            adjective: selectedAdj.text,
            noun: selectedNoun.text,
            verb: selectedVerb.text,
          }),
        });

        if (!response.ok) {
          throw new Error("クラフトリクエストが失敗しました。");
        }

        craftData = await response.json();
      }

      // UIエフェクトを発火させる (attribute に基づいて演出を変更)
      let effectTag = "normal";
      if (craftData.attribute === "火" || craftData.attribute === "熱") effectTag = "fire";
      else if (craftData.attribute === "水") effectTag = "water";
      else if (craftData.attribute === "風") effectTag = "wind";
      else if (craftData.attribute === "氷") effectTag = "ice";
      else if (craftData.attribute === "光") effectTag = "light";
      else if (craftData.attribute === "闇") effectTag = "shadow";

      triggerEffect(effectTag);

      // 行動ログ書き込み
      addLog(`[調合発動]: ${craftData.logText}`, "combo");

      // コンボ（シナジー連想）が適用されているか
      let buffMessage = "";
      let newAttackBuff = playerAttackBuff;
      let newCritChance = playerCritChance;
      let healAmount = 0;

      if (craftData.comboEffect && craftData.comboEffect.hasCombo) {
        setActiveComboShow({
          name: craftData.comboEffect.comboName,
          desc: craftData.comboEffect.description,
        });

        addLog(`【連想コンボ成立: ${craftData.comboEffect.comboName}】 ${craftData.comboEffect.description}`, "combo");

        // statBonusの適用
        const bonusType = craftData.comboEffect.statBonus;
        if (bonusType === "attack_up_10") {
          newAttackBuff += 10;
          setPlayerAttackBuff(newAttackBuff);
          buffMessage = "（自身の攻撃力＋10%）";
        } else if (bonusType === "attack_up_20") {
          newAttackBuff += 20;
          setPlayerAttackBuff(newAttackBuff);
          buffMessage = "（自身の攻撃力＋20%）";
        } else if (bonusType === "crit_up_15") {
          newCritChance += 15;
          setPlayerCritChance(newCritChance);
          buffMessage = "（会心率＋15%）";
        } else if (bonusType === "hp_heal_20") {
          healAmount = 20;
          setPlayerHp((prev) => Math.min(playerMaxHp, prev + healAmount));
          animateDamage(healAmount, false, true, false);
          buffMessage = "（HP 20回復）";
        } else if (bonusType === "speed_down_10") {
          buffMessage = "（敵を弱体化：攻撃力10%カット）";
          setEnemy((prev) => ({ ...prev, attackPower: Math.max(1, Math.floor(prev.attackPower * 0.9)) }));
        }
      } else {
        setActiveComboShow(null);
      }

      // ダメージ計算（基本ベース25ダメージ × 倍率 × 攻撃力バフ、クリティカル判定）
      const basePower = 25;
      const isCrit = Math.random() * 100 < newCritChance;
      const critMultiplier = isCrit ? 1.5 : 1.0;
      const rawDamage = basePower * craftData.damageMultiplier * critMultiplier * (1 + newAttackBuff / 100);
      const finalDamage = Math.max(1, Math.floor(rawDamage));

      setTimeout(() => {
        animateDamage(finalDamage, isCrit, false, true);
        const nextEnemyHp = Math.max(0, enemy.hp - finalDamage);
        setEnemy((prev) => ({ ...prev, hp: nextEnemyHp }));
        
        let strikeText = `敵に ${finalDamage} の「${craftData.attribute}」属性ダメージを与えた！${isCrit ? "【クリティカル！】" : ""}`;
        if (buffMessage) strikeText += ` ${buffMessage}`;
        addLog(strikeText, "player");

        // 使用した手札の耐久度・消費処理
        consumeUsedChips();

        // 敵HPチェック
        if (nextEnemyHp <= 0) {
          setTimeout(() => handleBattleOver("win"), 1200);
        } else {
          // 敵反撃
          setTimeout(() => handleEnemyAction(nextEnemyHp, false), 1200);
        }
      }, 1000);

    } catch (err: any) {
      console.error(err);
      addLog(`AI解析中に障害が発生しました。強制的に通常威力でスキルを調合しました！`, "system");
      
      // フロントエンドでのセーフティ・フォールバック
      const dummyDamage = 20;
      triggerEffect("normal");
      animateDamage(dummyDamage, false, false, true);
      const nextEnemyHp = Math.max(0, enemy.hp - dummyDamage);
      setEnemy((prev) => ({ ...prev, hp: nextEnemyHp }));
      
      addLog(`敵に ${dummyDamage} の物理ダメージを与えた。`, "player");
      consumeUsedChips();

      if (nextEnemyHp <= 0) {
        setTimeout(() => handleBattleOver("win"), 1200);
      } else {
        setTimeout(() => handleEnemyAction(nextEnemyHp, false), 1200);
      }
    }
  };

  const handleBattleOver = (result: "win" | "lose" | "draw") => {
    setBattleResult(result);
    setPhase("result");

    if (result === "win") {
      if (currentStage === 3) {
        addLog(`【★ダンジョン完全制覇★】素晴らしい調合錬成により、最下層の支配者「${enemy.name}」のシステムコードを完全に打ち破りました！`, "system");
      } else {
        addLog(`【STAGE ${currentStage} CLEAR】勝利！素晴らしいスキル調合により、${enemy.name}を打ち破りました！`, "system");
      }
      
      // 戦利品の付与：新規チップを3枚ランダム抽出し、1枚持ち帰れるチャンス！
      const getRandomFromAll = (pool: Omit<WordChip, "id" | "currentUses">[], type: WordType) => {
        const rand = pool[Math.floor(Math.random() * pool.length)];
        return createWordChip({
          ...rand,
          rarity: 1,
          maxUses: 1
        }, "loot");
      };

      const lootList = [
        getRandomFromAll(ADJECTIVES_POOL, "adjective"),
        getRandomFromAll(NOUNS_POOL, "noun"),
        getRandomFromAll(VERBS_POOL, "verb")
      ];
      setRewards(lootList);
      setRewardClaimed(false);
    } else {
      setRewards([]);
    }
  };

  const handleClaimReward = (rewardChip: WordChip) => {
    if (rewardClaimed) return;
    setDeck((prev) => [...prev, rewardChip]);
    setRewardClaimed(true);
    showFlash(`「${rewardChip.text} (${getWordTypeLabel(rewardChip.type)})」を獲得しデッキに格納しました！`);
  };

  return (
    <div className="h-screen max-h-screen flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-indigo-950/40 to-slate-950 text-slate-100 overflow-hidden font-sans relative">
      
      {/* 煌びやかな背景の流体・オーラ発光（華やかさを演出） */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] rounded-full bg-indigo-500/15 blur-[130px] animate-pulse" style={{ animationDuration: '7s' }} />
        <div className="absolute bottom-[15%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/15 blur-[135px] animate-pulse" style={{ animationDuration: '9s' }} />
        <div className="absolute top-[35%] left-[25%] w-[40%] h-[40%] rounded-full bg-pink-500/10 blur-[120px] animate-pulse" style={{ animationDuration: '11s' }} />
        <div className="absolute bottom-[-10%] left-[-5%] w-[35%] h-[35%] rounded-full bg-emerald-500/5 blur-[100px] animate-pulse" style={{ animationDuration: '13s' }} />
      </div>

      {/* 警告/情報 フラッシュトースト */}
      {flashMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="bg-indigo-600/95 border border-indigo-400/40 px-4 py-2 rounded-xl backdrop-blur-md text-xs font-mono font-bold tracking-wide text-white flex items-center gap-2 shadow-[0_10px_30px_rgba(99,102,241,0.5)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>{flashMessage}</span>
          </motion.div>
        </div>
      )}

      {/* ヘッダー */}
      <header className="border-b border-indigo-950/40 p-3 shrink-0 flex flex-col md:flex-row justify-between items-center gap-3 bg-slate-950/50 backdrop-blur-lg relative z-10 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-[0_0_18px_rgba(168,85,247,0.45)] border border-purple-400/30">
            <Sparkles className="w-4 h-4 text-white animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-pink-100 to-purple-200">
              WORD CRAFT ALCHEMY
            </h1>
            <p className="text-[9px] text-indigo-400/80 uppercase font-mono tracking-widest mt-0.5 font-bold">★ Prompt Engineering Card Battle ★</p>
          </div>
        </div>

        {/* AI速度/ローカル動作の切り替えスイッチ */}
        <div className="flex items-center gap-4 bg-slate-900/80 border border-slate-800/80 p-1.5 rounded-xl">
          <div className="flex items-center gap-1.5 pl-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <div className="text-[10px] text-slate-400 font-mono">調合AI判定速度:</div>
          </div>
          <button
            onClick={() => {
              setCraftMode("local");
              showFlash("【高速ローカル調合】に変更。遅延なしでサクサクサク攻撃できます！");
            }}
            className={`px-3 py-1 text-[11px] font-bold font-mono rounded-md transition-all cursor-pointer flex items-center gap-1 ${
              craftMode === "local"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>⚡ 高速ローカル (0ms)</span>
          </button>
          <button
            onClick={() => {
              setCraftMode("ai");
              showFlash("【クラウドリアルAI生成】に変更。重厚なGemini意味解析を体験します！");
            }}
            className={`px-3 py-1 text-[11px] font-bold font-mono rounded-md transition-all cursor-pointer flex items-center gap-1 ${
              craftMode === "ai"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-450 hover:text-slate-200"
            }`}
          >
            <span>🤖 クラウドAI (約3s)</span>
          </button>
        </div>
      </header>

      {/* メインステージ */}
      <main className="flex-1 h-0 p-4 shrink min-h-0 overflow-hidden flex flex-col gap-4 relative z-10">
        
        {/* ================== ダンジョン進行度インジケーターマップ (一面・二面・三面) ================== */}
        <div className="w-full bg-slate-950/70 p-3 rounded-2xl border border-indigo-500/20 max-w-4xl mx-auto shrink-0 relative z-20 shadow-xl backdrop-blur-md">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
            <div className="text-[11px] font-mono font-black tracking-wider text-indigo-300 uppercase flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
              <span>Dungeon Alchemy Progress Map</span>
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto py-1 sm:py-0">
              {[1, 2, 3].map((s) => {
                const isCompleted = s < currentStage;
                const isActive = s === currentStage;
                
                return (
                  <div key={s} className="flex items-center gap-1.5">
                    <div className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-2 transition-all duration-300 relative ${
                      isActive 
                        ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-indigo-400 text-indigo-100 font-bold shadow-[0_0_15px_rgba(99,102,241,0.25)]"
                        : isCompleted
                          ? "bg-slate-950/80 border-emerald-500/40 text-emerald-400 opacity-80"
                          : "bg-slate-950/30 border-slate-800 text-slate-500"
                    }`}>
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold font-mono leading-none ${
                        isActive 
                          ? "bg-indigo-500 text-white animate-pulse" 
                          : isCompleted 
                            ? "bg-emerald-500 text-slate-950" 
                            : "bg-slate-900 border border-slate-700 text-slate-500"
                      }`}>
                        {s}
                      </div>
                      <span className="text-[10px] tracking-wide font-extrabold whitespace-nowrap">
                        {s === 1 ? "一階: ヌルポインター" : s === 2 ? "二階: アグロ・エラー" : "三階/深淵: カオス・オファラ"}
                      </span>
                    </div>
                    {s < 3 && (
                      <div className={`w-3 md:w-6 h-0.5 transition-all duration-300 ${isCompleted ? "bg-emerald-500/40" : "bg-slate-800"}`} />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="text-[10px] font-mono text-slate-400 font-bold">
              STAGE STATUS: <span className="text-pink-400">{currentStage} / 3</span>
            </div>
          </div>
        </div>
        
        {/* =============== Phase 1: Preparation / Deck Building =============== */}
        {phase === "prep" && (
          <div className="flex-1 h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-0 overflow-hidden">
            
            {/* 左側：現在のプール (単語を追加する場所 - 親の高さに追従) */}
            <div className="lg:col-span-8 flex flex-col h-full min-h-0">
              <div className="bg-slate-900/40 border border-indigo-505/20 rounded-2xl p-4 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.4)] flex flex-col h-full min-h-0 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-36 h-36 bg-blue-500/5 blur-3xl pointer-events-none" />
                <div className="flex justify-between items-center mb-3 border-b border-indigo-500/10 pb-2 relative z-10">
                  <div className="flex items-center gap-2">
                    <Layers className="text-indigo-400 w-4 h-4" />
                    <h2 className="font-bold text-sm tracking-wide text-indigo-150">単語の基本プール</h2>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">カードをクリックしてデッキに編成</span>
                </div>

                <div className="space-y-4 flex-1 overflow-y-auto pr-1 min-h-0">
                  {/* 形容詞 */}
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-sky-400 mb-1.5 font-mono flex items-center gap-1">
                      <span className="w-1 h-2 bg-sky-500 rounded-full" />
                      形容詞系統 (Adjective)
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {adjPool.map((adj, idx) => (
                        <button
                          key={`pool_adj_${idx}`}
                          onClick={() => handleAddWord(adj)}
                          className="px-2.5 py-1 text-[11px] rounded-lg border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-150 transition-all flex items-center gap-1 cursor-pointer font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                        >
                          <Plus className="w-2.5 h-2.5 text-sky-400" />
                          <span>{adj.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 名詞 */}
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1.5 font-mono flex items-center gap-1">
                      <span className="w-1 h-2 bg-amber-500 rounded-full" />
                      名詞系統 (Noun)
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {nounPool.map((noun, idx) => (
                        <button
                          key={`pool_noun_${idx}`}
                          onClick={() => handleAddWord(noun)}
                          className="px-2.5 py-1 text-[11px] rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-150 transition-all flex items-center gap-1 cursor-pointer font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                        >
                          <Plus className="w-2.5 h-2.5 text-amber-400" />
                          <span>{noun.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 動詞 */}
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1.5 font-mono flex items-center gap-1">
                      <span className="w-1 h-2 bg-emerald-500 rounded-full" />
                      動詞系統 (Verb)
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {verbPool.map((verb, idx) => (
                        <button
                          key={`pool_verb_${idx}`}
                          onClick={() => handleAddWord(verb)}
                          className="px-2.5 py-1 text-[11px] rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-150 transition-all flex items-center gap-1 cursor-pointer font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                        >
                          <Plus className="w-2.5 h-2.5 text-emerald-400" />
                          <span>{verb.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>


                {/* 右側：現在のデッキ (30枚制限) */}
                <div className="lg:col-span-4 flex flex-col h-full min-h-0">
                  <div className="bg-slate-900/40 border border-purple-500/20 rounded-2xl p-4 backdrop-blur-md shadow-[0_12px_45px_rgba(0,0,0,0.5)] relative overflow-hidden flex flex-col h-full min-h-0">
                    <div className="absolute top-0 right-0 w-28 h-28 bg-purple-500/10 blur-2xl rounded-full pointer-events-none" />
                    
                    <div className="flex justify-between items-center mb-3 border-b border-indigo-500/10 pb-2 flex-shrink-0 relative z-10">
                      <div className="flex items-center gap-2">
                        <Layers className="text-indigo-400 w-4 h-4" />
                        <h2 className="font-bold text-sm text-indigo-150 tracking-wide">構築デッキ</h2>
                      </div>
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${deck.length === 30 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-indigo-500/10 text-indigo-300 border border-indigo-500/30"}`}>
                        {deck.length} / 30 枚
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-3 flex-shrink-0">
                      {/* 形容詞カウント */}
                      <div className="text-center text-[10px] font-mono bg-slate-950/60 px-2 py-1.5 rounded-lg border border-slate-800/85">
                        <div className="text-sky-400 leading-none mr-0.5">形容詞</div>
                        <div className="font-bold text-slate-100 mt-1">{deck.filter(w => w.type === "adjective").length}/10</div>
                      </div>
                      {/* 名詞カウント */}
                      <div className="text-center text-[10px] font-mono bg-slate-950/60 px-2 py-1.5 rounded-lg border border-slate-800/85">
                        <div className="text-amber-400 leading-none mr-0.5">名詞</div>
                        <div className="font-bold text-slate-100 mt-1">{deck.filter(w => w.type === "noun").length}/10</div>
                      </div>
                      {/* 動詞カウント */}
                      <div className="text-center text-[10px] font-mono bg-slate-950/60 px-2 py-1.5 rounded-lg border border-slate-800/85">
                        <div className="text-emerald-400 leading-none mr-0.5">動詞</div>
                        <div className="font-bold text-slate-100 mt-1">{deck.filter(w => w.type === "verb").length}/10</div>
                      </div>
                    </div>

                    {/* デッキ構成リスト */}
                    <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 border border-slate-850 bg-slate-950/40 p-2.5 rounded-xl mb-3 min-h-0Custom">
                      {deck.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-1.5 py-6">
                          <Layers className="w-6 h-6 opacity-30 animate-pulse" />
                          <p className="text-[11px] text-center px-4">デッキが空です。上のプールから選ぶか、おすすめを編成してください。</p>
                        </div>
                      ) : (
                        deck.map((chip) => (
                          <div 
                            key={chip.id} 
                            className="flex justify-between items-center bg-slate-900 border border-slate-800/80 px-2.5 py-1.5 rounded-lg text-[11px] group hover:border-slate-700 transition-all"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${chip.type === "adjective" ? "bg-sky-400" : chip.type === "noun" ? "bg-amber-400" : "bg-emerald-400"}`} />
                              <span className="text-slate-200 font-medium">{chip.text}</span>
                            </div>
                            <button
                              onClick={() => handleRemoveWord(chip.id)}
                              className="text-slate-500 hover:text-rose-400 p-0.5 rounded transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-auto flex-shrink-0">
                      <button
                        onClick={handleAutoDeck}
                        className="flex items-center justify-center gap-1 text-[11px] font-mono select-none px-2 py-2 rounded-xl border border-slate-800/80 hover:bg-slate-800 text-slate-300 font-medium transition-all cursor-pointer"
                      >
                        <Shuffle className="w-3.5 h-3.5 text-indigo-400" />
                        おすすめ
                      </button>
                      <button
                        onClick={() => handleStartBattle(1)}
                        disabled={!isValidDeck()}
                        className={`flex items-center justify-center gap-1 text-[11px] font-bold font-mono py-2 px-2 rounded-xl transition-all shadow-md cursor-pointer ${
                          isValidDeck() 
                            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 hover:shadow-[0_0_12px_rgba(99,102,241,0.4)]" 
                            : "bg-slate-800 text-slate-500 border border-slate-850 cursor-not-allowed"
                        }`}
                      >
                        <Play className="w-3.5 h-3.5" />
                        バトル開始
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            )}        {/* =============== Phase 2: Turn-based Battle =============== */}
        {phase === "battle" && (
          <div className="flex-1 h-0 flex flex-col gap-2 min-h-0 overflow-hidden">
            
            {/* 上部：バトルフィールド ＆ ステータス */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 relative flex-shrink-0">
              
              {/* ビジュアルエフェクトアニメーションの再生ステージ */}
              {activeEffect && (
                <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center rounded-xl overflow-hidden">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: [0, 0.9, 0.9, 0], scale: [0.92, 1.1, 1.1, 1], filter: ["blur(0px)", "blur(2px)", "blur(0px)"] }}
                    transition={{ duration: 1.1 }}
                    className={`w-full h-full flex items-center justify-center ${
                      activeEffect === "fire" ? "bg-rose-600/20 shadow-[inset_0_0_30px_rgba(244,63,94,0.4)]" :
                      activeEffect === "water" ? "bg-cyan-600/20 shadow-[inset_0_0_30px_rgba(6,182,212,0.4)]" :
                      activeEffect === "wind" ? "bg-teal-600/20 shadow-[inset_0_0_30px_rgba(20,184,166,0.4)]" :
                      activeEffect === "ice" ? "bg-sky-400/20 shadow-[inset_0_0_30px_rgba(56,189,248,0.4)]" :
                      activeEffect === "light" ? "bg-amber-400/20 shadow-[inset_0_0_30px_rgba(251,191,36,0.3)]" :
                      activeEffect === "shadow" ? "bg-purple-950/40 shadow-[inset_0_0_30px_rgba(168,85,247,0.4)]" :
                      activeEffect === "enemy_attack" ? "bg-red-950/40 shadow-[inset_0_0_30px_rgba(220,38,38,0.3)]" :
                      "bg-indigo-500/10"
                    }`}
                  >
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white bg-slate-950/90 border px-3 py-1 rounded-lg backdrop-blur-md animate-pulse">
                      {activeEffect === "fire" && "🔥 FIRE DAMAGE !!"}
                      {activeEffect === "water" && "💧 WATER splash !!"}
                      {activeEffect === "wind" && "🌀 TORNADO SLICE !!"}
                      {activeEffect === "ice" && "❄️ FROST FREEZE !!"}
                      {activeEffect === "light" && "✨ SHINING LASER !!"}
                      {activeEffect === "shadow" && "😈 DARK CHAOS !!"}
                      {activeEffect === "enemy_attack" && "⚠️ ENEMY HIT !!"}
                      {activeEffect === "normal" && "⚔️ NORMAL ATTACK !"}
                    </span>
                  </motion.div>
                </div>
              )}

              {/* 左：プレイヤーパネル */}
              <div className="md:col-span-5 bg-slate-900/40 border border-indigo-500/20 py-2 px-3 rounded-xl flex flex-col justify-between shadow-xl relative backdrop-blur-md">
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                      <User className="w-4 h-4 text-indigo-400 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="font-bold text-xs text-slate-100 tracking-wide flex items-center gap-1">
                        プレイヤー
                        <span className="text-[8px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1 rounded">Player</span>
                      </h3>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">攻撃UP: +{playerAttackBuff}% / 会心: {playerCritChance}%</p>
                    </div>
                  </div>
                  
                  {/* ダメージ数字ポップアップ：プレイヤー側 */}
                  {damagePopup && !damagePopup.isEnemy && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.8 }}
                      animate={{ opacity: [0, 1, 1, 0], y: [-5, -15, -15, -25] }}
                      transition={{ duration: 1.2 }}
                      className={`absolute top-2 right-3 font-mono font-bold text-sm px-2 py-0.5 rounded ${
                        damagePopup.isHeal ? "text-emerald-400 bg-emerald-950/90 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.3)]" : "text-rose-400 bg-rose-950/80 border border-rose-500/20"
                      }`}
                    >
                      {damagePopup.isHeal ? `+${damagePopup.amount} (Heal)` : `-${damagePopup.amount}`}
                    </motion.div>
                  )}
                </div>

                {/* プレイヤー外見・アバター表示 */}
                <div className="my-2 flex-shrink-0">
                  <div className="relative w-full h-24 bg-slate-950/60 rounded-lg overflow-hidden border border-indigo-950/40 flex items-center justify-center">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:10px_10px]" />
                    <div className="absolute w-16 h-16 rounded-full bg-indigo-500/5 blur-xl animate-pulse" />
                    <motion.div 
                      animate={{ y: [0, -4, 0] }}
                      transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                      className="flex flex-col items-center gap-1"
                    >
                      <div className="relative">
                        <BookOpen className="w-8 h-8 text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.4)]" strokeWidth={1.5} />
                        <motion.div 
                          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.4, 1, 0.4] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                          className="absolute -top-1 -right-1"
                        >
                          <Sparkles className="w-3 h-3 text-amber-300 fill-amber-300" />
                        </motion.div>
                      </div>
                      <span className="text-[8px] font-mono text-indigo-300 tracking-wider font-semibold uppercase">PROMPT CRAFT SPELLBOOK</span>
                    </motion.div>
                    
                    {/* アルティメットスペルのオーラワード */}
                    <motion.span 
                      animate={{ y: [12, -30], opacity: [0, 0.8, 0], x: [0, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 2.2, delay: 0.2 }}
                      className="absolute text-[8px] font-mono text-indigo-400"
                      style={{ left: "15%" }}
                    >ADJ</motion.span>
                    <motion.span 
                      animate={{ y: [15, -25], opacity: [0, 0.8, 0], x: [0, 3, 0] }}
                      transition={{ repeat: Infinity, duration: 2.5, delay: 1.0 }}
                      className="absolute text-[8px] font-mono text-purple-400"
                      style={{ right: "15%" }}
                    >VERB</motion.span>
                    <span className="absolute bottom-1.5 left-2 text-[8px] font-mono text-slate-650 opacity-40">SPELL_OK</span>
                  </div>
                </div>

                {/* HPゲージ */}
                <div className="space-y-1 mb-1.5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-rose-400 font-semibold flex items-center gap-1">
                      <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                      HP
                    </span>
                    <span className="font-bold text-slate-200">{playerHp} / {playerMaxHp}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-rose-500 to-pink-600 rounded-full"
                      animate={{ width: `${(playerHp / playerMaxHp) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* プレイヤーのパッシブ・状態バフ情報 */}
                <div className="bg-slate-950/60 p-1.5 rounded-lg border border-slate-800/80 font-mono text-[10px] text-slate-400 flex flex-wrap gap-1.5 items-center min-h-[26px]">
                  <span>バフ:</span>
                  {playerAttackBuff > 0 && (
                    <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-1.5 py-0.5 rounded text-[9px]">攻撃力+{playerAttackBuff}%</span>
                  )}
                  {playerCritChance > 5 && (
                    <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded text-[9px]">会心率+{playerCritChance - 5}%</span>
                  )}
                  {playerAttackBuff === 0 && playerCritChance === 5 && (
                    <span className="text-slate-500 text-[9px]">ボーナスなし</span>
                  )}
                </div>
              </div>

              {/* 中：ターンカウンター ＆ 現況 */}
              <div className="md:col-span-2 flex flex-col items-center justify-center text-center py-2 bg-slate-900/40 border border-slate-800 rounded-xl backdrop-blur-sm self-stretch">
                <Clock className="w-4 h-4 text-indigo-400 animate-pulse mb-1" />
                <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">Turn</span>
                <span className="text-lg font-black text-indigo-200 font-mono leading-none my-0.5">{currentTurn} / 7</span>
                <span className="text-[8px] text-indigo-300 font-mono bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-500/25">
                  残り {8 - currentTurn} ターン
                </span>
              </div>

              {/* 右：敵パネル */}
              <div className="md:col-span-5 bg-slate-900/40 border border-purple-500/20 py-2 px-3 rounded-xl flex flex-col justify-between shadow-xl relative backdrop-blur-md">
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-b ${enemy.imageColor} border p-0.5 flex items-center justify-center shadow-lg`}>
                      <Skull className="w-4 h-4 text-slate-100 animate-bounce" />
                    </div>
                    <div>
                      <h3 className="font-bold text-xs text-slate-100 tracking-wide flex items-center gap-1">
                        {enemy.name}
                        <span className="text-[8px] font-mono text-rose-400 bg-rose-500/10 border border-rose-500/20 px-1 rounded">Enemy</span>
                      </h3>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">基礎攻撃力: {enemy.attackPower}</p>
                    </div>
                  </div>

                  {/* ダメージ数字ポップアップ：敵側 */}
                  {damagePopup && damagePopup.isEnemy && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.8 }}
                      animate={{ opacity: [0, 1, 1, 0], y: [-5, -15, -15, -25] }}
                      transition={{ duration: 1.2 }}
                      className={`absolute top-2 right-3 font-mono font-bold text-sm px-2 py-0.5 rounded-lg ${
                        damagePopup.isCrit ? "text-amber-300 bg-orange-950 border border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.4)]" : "text-rose-400 bg-rose-950/80 border border-rose-500/20"
                      }`}
                    >
                      {damagePopup.isCrit ? `💥 -${damagePopup.amount} (CRIT)` : `-${damagePopup.amount}`}
                    </motion.div>
                  )}
                </div>

                {/* 敵モンスターの姿・ヴィジュアル表示 */}
                <div className="my-2 flex-shrink-0">
                  {enemy?.name?.includes("ヌルポインター") && (
                    <div className="relative w-full h-24 bg-slate-950/60 rounded-lg overflow-hidden border border-purple-950/40 flex items-center justify-center">
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(126,34,206,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(126,34,206,0.05)_1px,transparent_1px)] bg-[size:10px_10px]" />
                      <motion.div 
                        animate={{ scale: [1, 1.15, 0.95, 1], rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                        className="w-10 h-10 rounded bg-gradient-to-tr from-purple-600 via-indigo-700 to-cyan-500 blur-sm opacity-80 shadow-[0_0_15px_rgba(147,51,234,0.5)]"
                      />
                      <motion.div 
                        animate={{ scale: [1.1, 0.9, 1.1] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                        className="absolute w-7 h-7 border-2 border-cyan-405 rounded-sm transform rotate-45 flex items-center justify-center font-mono text-[8px] text-cyan-300 font-bold bg-slate-950/90 shadow-[0_0_10px_rgba(34,211,238,0.4)]"
                      >
                        NULL
                      </motion.div>
                      <span className="absolute top-2 left-3 text-[8px] font-mono text-purple-400 opacity-60">ERR_NULL_REF</span>
                      <span className="absolute bottom-2 right-3 text-[8px] font-mono text-cyan-400 opacity-60">0x00000000</span>
                    </div>
                  )}

                  {enemy?.name?.includes("アグロ・エラー") && (
                    <div className="relative w-full h-24 bg-slate-950/60 rounded-lg overflow-hidden border border-rose-950/40 flex items-center justify-center">
                      <div className="absolute top-0 inset-x-0 h-1 bg-[repeating-linear-gradient(-45deg,#f43f5e,#f43f5e_4px,#e11d48_4px,#e11d48_8px)] opacity-35" />
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-[repeating-linear-gradient(-45deg,#f43f5e,#f43f5e_4px,#e11d48_4px,#e11d48_8px)] opacity-35" />
                      <div className="absolute w-14 h-14 rounded-full bg-rose-600/10 blur-xl animate-pulse" />
                      <motion.svg 
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.6)]"
                      >
                        <path d="M12 2L2 22h20L12 2z" strokeWidth="1" opacity="0.3" fill="rgba(244,63,94,0.15)"/>
                        <path d="M12 6l-6 10h12l-6-10z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M10 12l2-2 2 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <circle cx="9" cy="14" r="1.5" fill="#f43f5e" />
                        <circle cx="15" cy="14" r="1.5" fill="#f43f5e" />
                      </motion.svg>
                      
                      <motion.div
                        animate={{ y: [8, -25], opacity: [0, 1, 0], x: [0, 4, -4] }}
                        transition={{ repeat: Infinity, duration: 2, delay: 0.1 }}
                        className="absolute bottom-4 left-1/3 w-1 h-1 rounded-full bg-amber-500 blur-[0.5px]"
                      />
                      <motion.div
                        animate={{ y: [12, -20], opacity: [0, 1, 0], x: [0, -6, 3] }}
                        transition={{ repeat: Infinity, duration: 1.8, delay: 0.8 }}
                        className="absolute bottom-3 right-1/3 w-1 h-1 rounded-full bg-orange-500 blur-[0.5px]"
                      />
                      <span className="absolute bottom-1.5 left-2.5 text-[8px] font-mono text-rose-500 opacity-60">STACK_OVERFLOW</span>
                    </div>
                  )}

                  {enemy?.name?.includes("カオス・オファラ") && (
                    <div className="relative w-full h-24 bg-slate-950/60 rounded-lg overflow-hidden border border-emerald-950/40 flex items-center justify-center">
                      <div className="absolute inset-0 bg-radial-at-c from-emerald-950/20 via-slate-950 to-slate-950 opacity-90" />
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
                        className="absolute w-16 h-16 border border-dashed border-emerald-500/20 rounded-full flex items-center justify-center"
      />
                      <motion.div 
                        animate={{ rotate: -360 }}
                        transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                        className="absolute w-12 h-12 border border-dotted border-teal-500/30 rounded-full"
                      />
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                        className="w-7 h-7 rounded-full bg-gradient-to-tr from-emerald-400 to-teal-400 flex items-center justify-center relative shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                      >
                        <span className="text-slate-950 text-[10px] font-black font-serif">Ω</span>
                      </motion.div>
                      <motion.span 
                        animate={{ y: [10, -35], opacity: [0, 1, 0], scale: [0.8, 1.1, 0.8] }}
                        transition={{ repeat: Infinity, duration: 2.2, delay: 0.3 }}
                        className="absolute text-[8px] font-serif text-teal-400 font-bold"
                        style={{ left: "25%" }}
                      >A</motion.span>
                      <motion.span 
                        animate={{ y: [12, -30], opacity: [0, 1, 0], scale: [0.8, 1.1, 0.8] }}
                        transition={{ repeat: Infinity, duration: 2.5, delay: 1.1 }}
                        className="absolute text-[8px] font-serif text-emerald-400 font-bold"
                        style={{ right: "25%" }}
                      >Z</motion.span>
                      <span className="absolute bottom-1.5 left-2.5 text-[8px] font-mono text-emerald-500 opacity-60">CHAOS_SPELL_ACTIVE</span>
                    </div>
                  )}
                </div>

                {/* HPゲージ */}
                <div className="space-y-1 mb-1.5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-rose-400 font-semibold flex items-center gap-1">
                      <Heart className="w-3 h-3 text-rose-500" />
                      HP
                    </span>
                    <span className="font-bold text-slate-200">{enemy.hp} / {enemy.maxHp}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"
                      animate={{ width: `${(enemy.hp / enemy.maxHp) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                <p className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 font-mono text-[10px] leading-normal text-slate-400 min-h-[26px]">
                  {enemy.description}
                </p>
              </div>

            </div>

            {/* 中部：調合スロット（手札から選んで装填する場所） */}
            <div className="bg-slate-900/40 border border-indigo-500/25 rounded-xl p-3 shadow-xl relative overflow-hidden flex-shrink-0 backdrop-blur-md">
              <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/5 blur-2xl pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row justify-between items-center gap-2 mb-2 border-b border-indigo-950/40 pb-1 flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="text-indigo-400 w-4 h-4" />
                  <h3 className="font-bold text-xs text-indigo-150 tracking-wide font-sans">
                    プロンプト錬成調合スロット（各系統1枚を選択）
                  </h3>
                </div>
                <div className="text-[10px] text-pink-400 font-mono font-bold animate-pulse">
                  ※全カード「単回使い切り」調合で消失
                </div>
              </div>

              {/* 3枚構成スロット */}
              <div className="grid grid-cols-3 gap-2 mb-2 flex-shrink-0">
                
                {/* 1. 形容詞 */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 flex flex-col items-center justify-center text-center min-h-[64px] relative hover:border-sky-500/40 transition-colors">
                  <span className="absolute top-1 left-1.5 px-1 rounded text-[8px] font-mono leading-none bg-sky-500/10 border border-sky-500/20 text-sky-450 font-semibold uppercase tracking-wide">
                    形容詞 (ADJ)
                  </span>
                  {selectedAdj ? (
                    <div className="space-y-0.5 mt-2.5">
                      <p className="text-[11px] font-bold text-slate-100 leading-tight">{selectedAdj.text}</p>
                      <p className="text-[8px] text-slate-400 font-mono"><button onClick={() => setSelectedAdj(null)} className="text-[8px] text-rose-400 hover:text-rose-350 cursor-pointer inline font-bold">[解除]</button></p>
                    </div>
                  ) : (
                    <div className="text-slate-650 flex flex-col items-center gap-0.5 mt-2">
                      <p className="text-[9px]">スロット空き</p>
                    </div>
                  )}
                </div>

                {/* 2. 名詞 */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 flex flex-col items-center justify-center text-center min-h-[64px] relative hover:border-amber-500/40 transition-colors">
                  <span className="absolute top-1 left-1.5 px-1 rounded text-[8px] font-mono leading-none bg-amber-500/10 border border-amber-500/20 text-amber-450 font-semibold uppercase tracking-wide">
                    名詞 (NOUN)
                  </span>
                  {selectedNoun ? (
                    <div className="space-y-0.5 mt-2.5">
                      <p className="text-[11px] font-bold text-slate-100 leading-tight">{selectedNoun.text}</p>
                      <p className="text-[8px] text-slate-400 font-mono"><button onClick={() => setSelectedNoun(null)} className="text-[8px] text-rose-400 hover:text-rose-350 cursor-pointer inline font-bold">[解除]</button></p>
                    </div>
                  ) : (
                    <div className="text-slate-650 flex flex-col items-center gap-0.5 mt-2">
                      <p className="text-[9px]">スロット空き</p>
                    </div>
                  )}
                </div>

                {/* 3. 動詞 */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 flex flex-col items-center justify-center text-center min-h-[64px] relative hover:border-emerald-500/40 transition-colors">
                  <span className="absolute top-1 left-1.5 px-1 rounded text-[8px] font-mono leading-none bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 font-semibold uppercase tracking-wide">
                    動詞 (VERB)
                  </span>
                  {selectedVerb ? (
                    <div className="space-y-0.5 mt-2.5">
                      <p className="text-[11px] font-bold text-slate-100 leading-tight">{selectedVerb.text}</p>
                      <p className="text-[8px] text-slate-400 font-mono"><button onClick={() => setSelectedVerb(null)} className="text-[8px] text-rose-400 hover:text-rose-350 cursor-pointer inline font-bold">[解除]</button></p>
                    </div>
                  ) : (
                    <div className="text-slate-650 flex flex-col items-center gap-0.5 mt-2">
                       <p className="text-[9px]">スロット空き</p>
                    </div>
                  )}
                </div>

              </div>

              {/* クラフト発動 ＆ 通常攻撃ボタン */}
              <div className="flex gap-2 items-center flex-shrink-0">
                <button
                  disabled={isAiLoading}
                  onClick={handleNormalAttack}
                  className="flex-1 px-3 py-2 rounded-lg font-mono text-[10px] text-slate-300 bg-slate-950 border border-slate-800 hover:bg-slate-800/80 hover:text-white transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Sword className="w-3.5 h-3.5 text-slate-400" />
                  通常攻撃 (威力5 / 手札1枚生成)
                </button>

                <button
                  disabled={isAiLoading || !selectedAdj || !selectedNoun || !selectedVerb}
                  onClick={handleCraftAttack}
                  className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-1 text-[11px] font-bold tracking-wide transition-all select-none shadow-md cursor-pointer ${
                    selectedAdj && selectedNoun && selectedVerb
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:shadow-[0_0_12px_rgba(124,58,237,0.5)] hover:from-violet-500 hover:to-indigo-500"
                      : "bg-slate-950 text-slate-600 border border-slate-850 cursor-not-allowed"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  {isAiLoading ? "AI判定中..." : "3枚錬金調合発動！"}
                </button>
              </div>
            </div>

            {/* 下部：手札 ＆ バトルログ */}
            <div className="flex-1 h-0 grid grid-cols-1 lg:grid-cols-12 gap-2 min-h-0">
              
              {/* 左：手札一覧 (8コラム分) */}
              <div className="lg:col-span-8 bg-slate-900/40 border border-indigo-500/20 p-3 rounded-xl flex flex-col h-full min-h-0 shadow-xl backdrop-blur-md">
                <div className="mb-2 flex justify-between items-center border-b border-indigo-500/10 pb-1 flex-shrink-0">
                  <h3 className="font-bold text-xs tracking-wide text-slate-100 flex items-center gap-1 flex-shrink-0">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    現在のバトル手札 (スロットへ入れる)
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono flex-shrink-0">計 {hand.length} 枚</span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5 flex-1 overflow-y-auto pr-1 min-h-0">
                  <AnimatePresence>
                    {hand.map((chip) => {
                      const isSelected = 
                        selectedAdj?.id === chip.id || 
                        selectedNoun?.id === chip.id || 
                        selectedVerb?.id === chip.id;
                      
                      return (
                        <motion.button
                          key={chip.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          onClick={() => toggleSelectHand(chip)}
                          disabled={isAiLoading}
                          className={`p-1.5 rounded-lg border flex flex-col justify-between text-left min-h-[64px] transition-all relative select-none cursor-pointer ${getTypeColor(chip.type)} ${
                            isSelected 
                            ? "ring-2 ring-indigo-500/80 border-indigo-400 bg-indigo-500/10 shadow-[0_0_10px_rgba(99,102,241,0.2)]" 
                            : ""
                          }`}
                        >
                          <span className="text-[8px] font-mono leading-none bg-slate-950/70 py-0.5 px-1 rounded text-indigo-300 font-semibold self-start">
                            {getWordTypeLabel(chip.type)}
                          </span>
                          <span className="text-[11px] font-bold leading-tight text-slate-100 my-0.5 truncate w-full">{chip.text}</span>
                          <div className="flex justify-between items-center w-full mt-0.5 pt-0.5 border-t border-slate-800/40 font-mono text-[8px] text-pink-400/95 leading-none font-bold">
                            <span>1回使い切り</span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>

              {/* 右：リアルタイム行動ログ (4コラム分) */}
              <div className="lg:col-span-4 bg-slate-900/40 border border-purple-500/20 p-3 rounded-xl flex flex-col h-full min-h-0 shadow-xl backdrop-blur-md">
                <div className="mb-1.5 border-b border-indigo-500/10 pb-1 flex justify-between items-center text-[10px] font-mono flex-shrink-0">
                  <span className="font-bold text-slate-300">戦闘ログ（履歴）</span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1 pr-1 text-slate-300 font-mono text-[10px] leading-relaxed select-text bg-slate-950/50 p-2 rounded-lg border border-slate-900 min-h-0">
                  {logs.length === 0 ? (
                    <div className="h-20 flex items-center justify-center text-slate-600 italic text-[9px]">
                      指令を選択してください...
                    </div>
                  ) : (
                    logs.map((log) => (
                      <div key={log.id} className="border-b border-slate-900/40 pb-1 last:border-b-0">
                        {log.type === "player" && (
                          <span className="text-indigo-400 font-semibold">[自] </span>
                        )}
                        {log.type === "enemy" && (
                          <span className="text-rose-400 font-semibold">[敵] </span>
                        )}
                        {log.type === "combo" && (
                          <span className="text-amber-400 font-semibold">[錬成] </span>
                        )}
                        {log.type === "system" && (
                          <span className="text-slate-500 font-semibold">[情] </span>
                        )}
                        <span>{log.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* =============== Phase 3: Battle Result Summary =============== */}
        {phase === "result" && (
          <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full text-center overflow-y-auto pr-1">
            
            <div className="bg-slate-900/90 border border-indigo-500/30 p-8 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] relative overflow-hidden backdrop-blur-md w-full my-auto">
              <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none animate-pulse" />
              
              {/* ダンジョン位置・進行度 */}
              <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/80 border border-indigo-500/30 text-[10px] font-mono font-bold tracking-wider text-indigo-300 uppercase">
                <span>Dungeon Stage: </span>
                <span className="text-pink-400">{currentStage === 1 ? "第1階層 / 三面中" : currentStage === 2 ? "第2階層 / 三面中" : "最終階層（最下層）"}</span>
              </div>

              {/* アイコン */}
              {battleResult === "win" ? (
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto mb-4 animate-bounce shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                  <Award className="w-10 h-10 text-emerald-400" />
                </div>
              ) : battleResult === "lose" ? (
                <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto mb-4 animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.3)]">
                  <Skull className="w-10 h-10 text-rose-400" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mx-auto mb-4 animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                  <Clock className="w-10 h-10 text-amber-400" />
                </div>
              )}

              {/* タイトル */}
              <h2 className="text-2xl md:text-3xl font-black tracking-wider uppercase mb-2">
                {battleResult === "win" ? (
                  currentStage === 3 ? (
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-350 via-amber-400 to-amber-200 animate-pulse">🎉 Dungeon Victory 🎉</span>
                  ) : (
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Stage Cleared !!</span>
                  )
                ) : (
                  battleResult === "lose" ? (
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-pink-500">Defeated in Dungeon</span>
                  ) : (
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Timeup / Strategic Draw</span>
                  )
                )}
              </h2>

              <p className="text-[10px] text-indigo-300 font-mono tracking-widest uppercase mb-6 font-bold">
                {currentStage === 1 ? "一の試練「ヌルポインター戦」" : currentStage === 2 ? "二の試練「アグロ・エラー戦」" : "終焉の試練「カオス・オファラ戦」"} ・ 戦績リポート
              </p>

              {/* バトル要約メッセージ */}
              <div className="bg-slate-950/85 border border-indigo-500/10 p-4 rounded-xl text-xs md:text-sm leading-relaxed text-slate-100 font-medium mb-6 shadow-inner">
                {battleResult === "win" && (
                  currentStage === 3 ? (
                    `素晴らしい！ 最終階層の支配者「カオス・オファラ」（HP：0）のシステムすべてを無事に分解・撃破しました！ あなたが調合した優れたスペルにより、言語世界は救われました。ダンジョン完全制覇おめでとうございます！`
                  ) : (
                    `おめでとうございます！ 第 ${currentStage} 階層をクリアしました。 ${enemy.name}（HP：0）の無力化に成功。 下に提示される新規ワードチップの中から「戦利品」を1つ選択して手に入れてください！`
                  )
                )}
                {battleResult === "lose" && `悔しい敗北です... 敵の猛攻（HPが残り ${enemy.hp}）によってシステムの整合性を維持できませんでした。デッキ調整、または言葉の組み合わせを見直して、第 ${currentStage} 階層へ再度挑みましょう！`}
                {battleResult === "draw" && `7ターンを生存し終了しました！ 敵HPを削ったものの、倒し切ることは出来ませんでした（敵HP残り ${enemy.hp}）。より強烈なコンボが生み出すダメージ倍率が必要です。第 ${currentStage} 階層を再度攻略しましょう。`}
              </div>

              {/* 報酬配布セクション（勝利時のみ表示） */}
              {battleResult === "win" && rewards.length > 0 && (
                <div className="mb-8 p-4 bg-slate-950/80 border border-indigo-500/20 rounded-xl relative">
                  <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-indigo-500 via-pink-500 to-purple-500" />
                  <p className="text-xs font-mono font-bold text-amber-300 uppercase mb-3 flex items-center justify-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-450 animate-pulse" />
                    戦利品ボーナス：新しい単語を1枚獲得可能！
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {rewards.map((rewardChip, idx) => (
                      <button
                        key={`reward_${idx}`}
                        disabled={rewardClaimed}
                        onClick={() => handleClaimReward(rewardChip)}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${getTypeColor(rewardChip.type)} ${
                          rewardClaimed ? "opacity-50 cursor-not-allowed border-slate-800" : "hover:scale-103 shadow-md hover:shadow-indigo-500/10"
                        }`}
                      >
                        <span className="text-[10px] font-bold font-mono leading-none bg-slate-950/90 px-2 py-0.5 rounded text-white border border-slate-800 mb-1.5 flex items-center gap-1">
                          {getWordTypeLabel(rewardChip.type)}
                        </span>
                        <span className="text-sm font-black text-white tracking-wide">{rewardChip.text}</span>
                        <span className="text-[10px] bg-pink-500/10 border border-pink-500/20 px-2 py-0.5 rounded-full text-pink-300 font-mono font-bold mt-2">
                          1回使い切り
                        </span>
                      </button>
                    ))}
                  </div>
                  {rewardClaimed && (
                    <p className="text-[10px] text-emerald-300 font-bold font-mono mt-3 animate-pulse">
                      ✓ カードを獲得しました。次回バトルに向けて自動的にデッキに格納されました！
                    </p>
                  )}
                </div>
              )}

              {/* コントロール */}
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                {battleResult === "win" ? (
                  currentStage < 3 ? (
                    <>
                      <button
                        onClick={() => {
                          setPhase("prep");
                        }}
                        className="w-full sm:w-auto px-6 py-3 rounded-xl font-mono text-xs text-slate-200 border border-slate-705 bg-slate-950 hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4 text-slate-350" />
                        調合プール（デッキ）へ戻る
                      </button>
                      <button
                        onClick={() => {
                          handleStartBattle(currentStage + 1);
                        }}
                        className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:from-emerald-400 hover:to-teal-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                      >
                        <Sword className="w-4 h-4 text-slate-950" />
                        次の階層（第 {currentStage + 1} 階層）へ進む！
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setPhase("prep");
                        setCurrentStage(1);
                      }}
                      className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                    >
                      <RotateCcw className="w-4 h-4 text-white animate-spin" style={{ animationDuration: '6s' }} />
                      最初の階層（ステージ1）に戻って再挑戦
                    </button>
                  )
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setPhase("prep");
                        setCurrentStage(1);
                      }}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl font-mono text-xs text-slate-200 border border-slate-705 bg-slate-950 hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-slate-350" />
                      デッキをリビルドする
                    </button>
                    <button
                      onClick={() => handleStartBattle(currentStage)}
                      className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold bg-gradient-to-r from-rose-600 to-orange-600 text-white hover:from-rose-500 hover:to-orange-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                    >
                      <Sword className="w-4 h-4" />
                      第 {currentStage} 階層にリベンジ！
                    </button>
                  </>
                )}
              </div>

            </div>

          </div>
        )}

      </main>

      {/* フッター */}
      <footer className="border-t border-slate-900/80 p-4 shrink-0 text-center text-[10px] font-mono text-slate-500 tracking-wide">
        &copy; 2026 WORD CRAFT ALCHEMY. SPECIFICATION RUNTIME PREVIEW. SYSTEM DESIGN BY EXPERT GAME DESIGNER.
      </footer>
    </div>
  );
}
