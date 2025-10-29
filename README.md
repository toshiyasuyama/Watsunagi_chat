<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Watsunagi Chat - Co-creative AI Assistant

職人、研究者、マネージャー向けの共創型AIアシスタント。音声・テキスト入力を自動整理し、検索可能なナレッジベースとして蓄積できる日英バイリンガル対応のナレッジマネジメントシステムです。

A co-creative AI assistant for craftsmen, researchers, and managers. Automatically organizes voice and text inputs into a searchable knowledge base with bilingual support (Japanese/English).

View your app in AI Studio: https://ai.studio/apps/drive/1-4iRivNHB46SwFQQnbqv3lt8ORkkk-HM

---

## 主な機能 / Key Features

### 音声入出力 / Voice I/O
- リアルタイム音声認識（Gemini Live Session使用）
- 音声合成による応答再生（日本語/英語対応）
- Real-time speech-to-text transcription using Gemini Live Session
- Text-to-speech for assistant responses (Japanese/English)

### 自動意図分類 / Intent Classification
- ユーザー入力が「質問」か「陳述」かを自動判定
- 判定結果に応じて処理を最適化
- Automatically classifies user input as QUESTION or STATEMENT
- Optimized processing based on classification results

### ナレッジ管理 / Knowledge Management
- 自動的にテキスト分析とタグ付け
- タイムスタンプ、ユーザー情報付きで保存
- Automatic text analysis and tagging
- Stores entries with timestamps and user attribution

### セマンティック検索 / Semantic Search
- 自然言語でナレッジベース検索
- 内容、タグ、日付、ユーザー情報で検索可能
- Natural language search across knowledge base
- Search by content, tags, dates, and user information

### マルチビューUI / Multi-View Interface
- **チャットビュー**: 会話形式のインターフェース
- **ナレッジWiki**: 整理された知識の表示
- **フィードビュー**: タイムライン形式の情報表示
- **Chat View**: Conversational interface
- **Knowledge Wiki**: Organized knowledge display
- **Feed View**: Timeline-based information view

---

## 技術スタック / Tech Stack

- **Frontend**: React 19.2.0 + TypeScript 5.8.2
- **Build Tool**: Vite 6.2.0
- **AI**: Google Generative AI (@google/genai 1.26.0)
- **Styling**: Tailwind CSS (via CDN)
- **Audio**: Web Audio API (PCM encoding/decoding)

---

## セットアップ / Setup

### 前提条件 / Prerequisites

- Node.js (v18以上推奨 / v18+ recommended)
- Gemini API Key ([取得はこちら](https://ai.google.dev/))

### インストール手順 / Installation

1. **リポジトリをクローン / Clone the repository**
   ```bash
   git clone <repository-url>
   cd Watsunagi_chat
   ```

2. **依存関係をインストール / Install dependencies**
   ```bash
   npm install
   ```

3. **環境変数を設定 / Set environment variables**

   `.env.local`ファイルを作成し、Gemini API Keyを設定してください：

   Create a `.env.local` file and set your Gemini API Key:
   ```bash
   GEMINI_API_KEY=your_api_key_here
   ```

4. **開発サーバーを起動 / Start development server**
   ```bash
   npm run dev
   ```

5. **ブラウザでアクセス / Open in browser**

   http://localhost:3000 にアクセスしてください

   Navigate to http://localhost:3000

---

## 使い方 / Usage

1. **ログイン**: ユーザー名を入力して入室
2. **情報入力**: マイクボタンで音声入力、またはテキスト入力
3. **自動分類**:
   - 質問の場合 → ナレッジベースから検索して回答
   - 陳述の場合 → 自動分析してナレッジベースに保存
4. **音声再生**: スピーカーボタンで応答を音声再生
5. **ビュー切替**: ヘッダーのアイコンでWiki/Feedビューに切替

---

## プロジェクト構成 / Project Structure

```
Watsunagi_chat/
├── components/              # Reactコンポーネント
│   ├── ChatWindow.tsx      # チャット表示
│   ├── InputBar.tsx        # 入力バー
│   ├── KnowledgePanel.tsx  # Wiki/Feedビュー
│   ├── Login.tsx           # ログイン画面
│   ├── icons.tsx           # SVGアイコン
│   └── RoleIcons.tsx       # ユーザー/アシスタントアイコン
├── hooks/                   # カスタムReactフック
│   └── useVoiceProcessor.ts # 音声処理フック
├── services/                # 外部サービス連携
│   └── geminiService.ts    # Gemini API連携
├── utils/                   # ユーティリティ
│   └── audioUtils.ts       # 音声エンコード/デコード
├── App.tsx                  # メインアプリケーション
├── types.ts                 # TypeScript型定義
├── index.tsx                # エントリーポイント
├── vite.config.ts           # Vite設定
├── tsconfig.json            # TypeScript設定
└── package.json             # 依存関係
```

---

## 現在の制限事項 / Current Limitations

### データベース / Database
- **データベース未実装**: 全データはメモリ上（React state）に保存
- **永続化なし**: ページリロードで全データが消失
- **マルチユーザー共有不可**: ブラウザ間でデータ共有できません

### ログイン機能 / Login Feature
- **簡易実装**: ユーザー名入力のみ（パスワードなし）
- **認証なし**: 誰でも任意のユーザー名で入室可能
- **セッション管理なし**: リロードでログアウト

**注意**: 現在はプロトタイプ段階です。本番環境での使用には適していません。

---

## 今後の開発予定 / Future Development

- [ ] データベース導入（Supabase / Firebase / PostgreSQL）
- [ ] 本格的な認証機能（OAuth / JWT）
- [ ] ユーザー管理システム
- [ ] データの永続化と同期
- [ ] マルチユーザー対応の強化
- [ ] 検索機能の改善
- [ ] エクスポート機能（CSV / JSON）
- [ ] モバイル対応の最適化

---

## ビルド / Build

本番用ビルドを作成する場合：

To create a production build:

```bash
npm run build
```

ビルド結果は`dist/`ディレクトリに出力されます。

プレビュー確認：

Preview the build:

```bash
npm run preview
```

---

## ライセンス / License

このプロジェクトはプロトタイプです。ライセンスについては開発者にお問い合わせください。

This is a prototype project. Please contact the developer for licensing information.
