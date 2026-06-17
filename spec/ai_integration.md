# ゲーム仕様書：AI連携と推奨システム構成

## 1. 推奨API選定
- **選定API**: Google Gemini API
- **推奨モデル**: `gemini-3.5-flash`
  - **選定理由**: 
    - 非常に高速で軽量かつ低コストであり、リアルタイム性が求められる戦闘中のクラフト処理に最適。
    - **Structured Outputs (構造化出力)** 機能をサポートしており、開発者が定義した厳密なJSONスキーマ（Response Schema）に従ったデータを100%の精度で出力可能。

## 2. 推奨バックエンド技術スタック
- **サーバータイプ**: Full-stack (Server + Client) 構成
- **サーバー言語/フレームワーク**: Node.js + Express (TypeScript)
  - **理由**: セキュリティ上、APIキーをブラウザ/フロントエンドに露出させてはならないため、Expressサーバーを中継（Proxy）してGemini APIを呼び出す。
  - **通信フロー**:
    1. フロントエンドから、クラフトした3つの単語を `POST /api/craft` 宛てに送信する。
    2. バックエンドサーバー（Express）がリクエストを受け取り、`GEMINI_API_KEY` を用いてGemini APIを呼び出す。
    3. Gemini APIが判定結果をJSON形式で返却する。
    4. バックエンドサーバーがフロントエンドに必要な判定結果をそのまま返却する。

## 3. JSONデータ出力定義 (Response Schema)
Geminiの `responseSchema` 機能を用いて一律に出力させるJSONの型定義。

### スキーマ構造
```json
{
  "type": "object",
  "properties": {
    "attribute": {
      "type": "string",
      "description": "スキルの属性。'火', '水', '風', '熱', '氷', '光', '闇' のいずれか１つ。"
    },
    "damageMultiplier": {
      "type": "number",
      "description": "スキルのダメージ倍率。1.0を基準とし、開発側で想定する0.5から3.0の間の数値。"
    },
    "range": {
      "type": "string",
      "description": "スキルの攻撃範囲。例: '単体', '範囲', '全体' などのいずれか１つ。"
    },
    "effectType": {
      "type": "string",
      "description": "ゲーム画面上で再生するビジュアルエフェクトの識別キー。例: 'fire_explosion', 'water_splash', 'physical_slash', 'cosmic_blast' など。"
    },
    "comboEffect": {
      "type": "object",
      "description": "単語チップ同士の連想から生じる追加ボーナス（コンボ）。",
      "properties": {
        "hasCombo": {
          "type": "boolean",
          "description": "単語間にシナジー・連想コンボが発生しているかどうか。"
        },
        "comboName": {
          "type": "string",
          "description": "連想されるコンボ名（例: '灼熱のピザパーティ', '雪国の鋭刃'など）。発生していない場合は空文字。"
        },
        "description": {
          "type": "string",
          "description": "追加効果の内容（例: '赤と熱のイメージによる連想コンボ！3ターンの間、敵に火傷状態を付与。'）。"
        },
        "statBonus": {
          "type": "string",
          "description": "ゲーム内のシステムが解釈可能なボーナス適用タグ。例: 'attack_up_20', 'speed_down_10', 'none'。"
        }
      },
      "required": ["hasCombo", "comboName", "description", "statBonus"]
    },
    "logText": {
      "type": "string",
      "description": "戦闘時のログ画面に表示されるユニークで魅力的なテキスト表現。例: '〇〇は激しいピザを投げつけた！熱々のチーズが敵を襲う！'"
    }
  },
  "required": ["attribute", "damageMultiplier", "range", "effectType", "comboEffect", "logText"]
}
```
