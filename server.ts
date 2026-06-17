import { GoogleGenAI, Type } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API Keyの取得。無い場合はエラー出力をフロントエンドに促すため
const getGeminiApiKey = () => {
  return process.env.GEMINI_API_KEY;
};

// API: スキルクラフト
app.post("/api/craft", async (req, res) => {
  const { adjective, noun, verb } = req.body;

  if (!adjective || !noun || !verb) {
    return res.status(400).json({ error: "形容詞、名詞、動詞が全て必要です。" });
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // APIキーがない場合のフォールバックデータ（ユーザーへの親切な案内も含める）
    return res.json({
      attribute: "熱",
      damageMultiplier: 1.2,
      range: "単体",
      effectType: "fire_explosion",
      comboEffect: {
        hasCombo: true,
        comboName: "未設定の火遊び (フォールバック)",
        description: "※APIキーが未設定のためデモデータが再生されました。設定すると完全に動的なAI戦闘が楽しめます！",
        statBonus: "attack_up_20"
      },
      logText: `「${adjective}」の「${noun}」を「${verb}」！(APIキーを設定するとさらに面白い表現が自動生成されます。)`
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const userPrompt = `形容詞:「${adjective}」, 名詞:「${noun}」, 動詞:「${verb}」 の組み合わせを評価してください。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: `あなたは極速で応答するゲームマスターです。思考時間を削り、最短でJSONを生成してください。
入力された【形容詞】【名詞】【動詞】からなるスキルを評価し、属性、ダメージ倍率、範囲、エフェクト、およびそれらの単語の連想関係から発生する追加ボーナス「コンボ」を瞬時に判定してください。

属性（attribute）は必ず： '火', '水', '風', '熱', '氷', '光', '闇' から1つ選ぶ。
ダメージ倍率（damageMultiplier）は、0.5から3.0の間。
攻撃範囲（range）は、'単体', '範囲', '全体' から1つ選ぶ。
エフェクト（effectType）は：'fire_explosion', 'water_splash', 'physical_slash', 'cosmic_blast', 'shining_beam', 'dark_hole', 'wind_tornado' から選ぶ。

【コンボ判定ルール】:
3つの単語から何らかの連想が思い浮かぶなら、hasComboをtrueにし、コンボ名（comboName：最大10文字）と、効果説明（description：最大20文字）、および適用タグ（statBonus：'attack_up_10', 'attack_up_20', 'speed_down_10', 'hp_heal_20', 'crit_up_15', 'none' のいずれか）を極力設定する。特に連想がなければ、hasComboはfalse、statBonusは"none"、その他は空にする。

戦闘ログテキスト（logText）は、そのスキルがどのように発動したかを最大25文字程度の魅力的な短い一言で表現する。`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            attribute: {
              type: Type.STRING,
              description: "スキルの属性。'火', '水', '風', '熱', '氷', '光', '闇' のいずれか１つ。"
            },
            damageMultiplier: {
              type: Type.NUMBER,
              description: "スキルのダメージ倍率。0.5から3.0の間の数値。"
            },
            range: {
              type: Type.STRING,
              description: "スキルの攻撃範囲。'単体', '範囲', '全体' のいずれか１つ。"
            },
            effectType: {
              type: Type.STRING,
              description: "ゲーム画面上で再生するビジュアルエフェクトの識別キー。"
            },
            comboEffect: {
              type: Type.OBJECT,
              description: "単語チップ同士の連想から生じる追加ボーナス（コンボ）。",
              properties: {
                hasCombo: {
                  type: Type.BOOLEAN,
                  description: "単語間にシナジー・連想コンボが発生しているかどうか。"
                },
                comboName: {
                  type: Type.STRING,
                  description: "連想されるコンボ名。発生していない場合は空文字。"
                },
                description: {
                  type: Type.STRING,
                  description: "追加効果の内容。"
                },
                statBonus: {
                  type: Type.STRING,
                  description: "ゲーム内のシステムが解釈可能なボーナス適用タグ。"
                }
              },
              required: ["hasCombo", "comboName", "description", "statBonus"]
            },
            logText: {
              type: Type.STRING,
              description: "戦闘時のログ画面に表示されるユニークで魅力的なテキスト表現。"
            }
          },
          required: ["attribute", "damageMultiplier", "range", "effectType", "comboEffect", "logText"]
        }
      }
    });

    const bodyText = response.text || "{}";
    const result = JSON.parse(bodyText.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "スキルの生成中にエラーが発生しました。", details: error.message });
  }
});

async function startServer() {
  // Vite Webpack-like dev integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
