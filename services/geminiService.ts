import { GoogleGenAI, Type, Modality } from "@google/genai";
import { KnowledgeEntry } from "../types";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const classifyIntent = async (text: string, language: 'ja' | 'en'): Promise<'QUESTION' | 'STATEMENT'> => {
  const prompts = {
    ja: `ユーザーの入力が、情報を求める「質問（QUESTION）」か、情報を記録するための「発言（STATEMENT）」かを分類してください。
応答は必ず "QUESTION" または "STATEMENT" のいずれか一単語のみで返してください。

ユーザー入力: "${text}"`,
    en: `Classify the user's input as either a "QUESTION" for seeking information or a "STATEMENT" for recording information.
Respond with only one word: "QUESTION" or "STATEMENT".

User input: "${text}"`
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompts[language],
      config: {
        temperature: 0,
      }
    });

    const classification = response.text.trim().toUpperCase();
    if (classification === 'QUESTION') {
      return 'QUESTION';
    }
    return 'STATEMENT';
  } catch (error) {
    console.error("Error classifying intent with Gemini:", error);
    const questionKeywords = language === 'ja'
        ? ['？', '教えて', '何', 'なに', 'どこ', '誰', 'いつ', 'なぜ', 'どうして', '質問']
        : ['?', 'what', 'who', 'where', 'when', 'why', 'how', 'tell me'];
    if (questionKeywords.some(keyword => text.toLowerCase().includes(keyword))) {
        return 'QUESTION';
    }
    return 'STATEMENT';
  }
};

export const analyzeAndTagText = async (text: string, language: 'ja' | 'en'): Promise<{ summary: string; tags: string[] }> => {
    const prompts = {
        ja: `以下のテキストから、要点、日付、現場、課題、解決策、素材などの重要な情報を抽出し、JSON形式で要約とタグを生成してください。タグは簡潔なキーワードにしてください。\n\nテキスト：\n「${text}」`,
        en: `From the following text, extract key information such as main points, dates, locations, problems, solutions, and materials. Generate a summary and tags in JSON format. Tags should be concise keywords.\n\nText:\n"${text}"`
    };
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompts[language],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: language === 'ja' ? "テキストの要約" : "Summary of the text",
            },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: language === 'ja' ? "抽出されたキーワードタグ" : "Extracted keyword tags",
            },
          },
          required: ["summary", "tags"],
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result;
  } catch (error) {
    console.error("Error analyzing text with Gemini:", error);
    return { summary: text, tags: [language === 'ja' ? "未分類" : "untagged"] };
  }
};

export const searchKnowledgeBase = async (query: string, knowledgeBase: KnowledgeEntry[], language: 'ja' | 'en'): Promise<string> => {
    if (knowledgeBase.length === 0) {
        return language === 'ja' ? "ナレッジベースに情報がありません。" : "The knowledge base is empty.";
    }

    const knowledgeContext = knowledgeBase.map(entry => {
        return `- Content: ${entry.content}\n  Tags: ${entry.tags.join(', ')}\n  Timestamp: ${entry.timestamp.toLocaleString()}\n User: ${entry.user}`;
    }).join('\n\n');

    const prompts = {
        ja: `あなたは、現場のナレッジベースを検索する専門のアシスタントです。以下の手順に従って、ユーザーの質問に回答してください。

1. **質問意図の解析**:
   - ユーザーの質問から「何を」「どの現場・日時で」「どの情報種別（例：配合、課題、解決策）」を求めているかを特定します。

2. **意味ベース検索**:
   - ナレッジベース全体（内容、タグ、日時）を対象に、単語の一致だけでなく、意味的な関連性が高い情報を検索します。同義語や言い換えも考慮してください。

3. **回答の生成**:
   - 抽出した関連情報に基づいて、簡潔かつ論理的に回答を生成します。関連情報がない場合は、その旨を伝えてください。

4. **意図の確認 (必要な場合)**:
   - 質問が曖昧で複数の解釈ができる場合（例：「昨日の現場」が複数ある）、ユーザーに確認の質問をしてください。例：「“昨日の現場”とは、Aプロジェクトのことですか？」

---

# ナレッジベース情報
${knowledgeContext}

---

# ユーザーの質問
${query}`,
        en: `You are an expert assistant for searching a site's knowledge base. Follow these steps to answer the user's question.

1.  **Analyze Query Intent**:
    *   Identify "what", "where/when", and "what type of information" (e.g., formula, issue, solution) the user is asking for.

2.  **Semantic Search**:
    *   Search the entire knowledge base (content, tags, timestamp, user) for information that is semantically related to the query, not just keyword matches. Consider synonyms and rephrasing.

3.  **Generate Answer**:
    *   Synthesize a concise and logical answer based on the relevant information found. If no relevant information is found, state that.

4.  **Clarify Ambiguity (if needed)**:
    *   If the query is ambiguous (e.g., "yesterday's site" could refer to multiple projects), ask the user for clarification. Example: "By 'yesterday's site,' do you mean Project A?"

---

# KNOWLEDGE BASE
${knowledgeContext}

---

# USER'S QUESTION
${query}`
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompts[language],
        });
        return response.text;
    } catch (error) {
        console.error("Error searching knowledge with Gemini:", error);
        return language === 'ja' ? "検索中にエラーが発生しました。" : "An error occurred during the search.";
    }
};

export const synthesizeSpeech = async (text: string, language: 'ja' | 'en'): Promise<string | null> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: language === 'ja' ? 'Kore' : 'Zephyr' }, 
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;
    } catch (error) {
        console.error("Error synthesizing speech:", error);
        return null;
    }
};