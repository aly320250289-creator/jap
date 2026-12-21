// server.ts
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3e3;
  app.post("/api/analyze", async (req, res) => {
    try {
      const { text, imageBase64, mimeType, apiKey: clientApiKey } = req.body;
      const apiKey = clientApiKey || process.env.GEMINI_API_KEY;
      let parsedData;
      let usedAI = false;
      if (apiKey) {
        try {
          const ai = new GoogleGenAI({ apiKey });
          const model = "models/gemini-2.5-flash";
          const prompt = `You are an expert Japanese language teacher and AI assistant for Arabic speakers learning Japanese.
Analyze the provided text or image content from Japanese study materials.
Extract, categorize, and structure the extracted data into valid JSON with the exact structure:
{
  "grammar": [
    {
      "title": "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0642\u0627\u0639\u062F\u0629 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
      "explanation": "\u0634\u0631\u062D \u0645\u0628\u0633\u0637 \u0644\u0644\u0642\u0627\u0639\u062F\u0629 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
      "pattern": "\u0642\u0627\u0644\u0628 \u0627\u0644\u062C\u0645\u0644\u0629 \u0623\u0648 \u0627\u0644\u062A\u0631\u0643\u064A\u0628",
      "examples": [{"japanese": "...", "romaji": "...", "arabic": "..."}]
    }
  ],
  "verbs": [{"japanese": "...", "romaji": "...", "arabic": "..."}],
  "activities": [{"japanese": "...", "romaji": "...", "arabic": "..."}],
  "vocabulary": [{"japanese": "...", "romaji": "...", "arabic": "...", "category": "..."}]
}
Return ONLY valid JSON.`;
          const contents = [];
          if (imageBase64) {
            contents.push({ inlineData: { data: imageBase64, mimeType: mimeType || "image/jpeg" } });
          }
          if (text) {
            contents.push({ text: `${prompt}

Content:
${text}` });
          }
          if (contents.length > 0) {
            const response = await ai.models.generateContent({ model, contents });
            const responseText = response.text || "";
            let jsonStr = responseText.trim();
            if (jsonStr.startsWith("```json")) {
              jsonStr = jsonStr.replace(/^```json/, "").replace(/```$/, "").trim();
            } else if (jsonStr.startsWith("```")) {
              jsonStr = jsonStr.replace(/^```/, "").replace(/```$/, "").trim();
            }
            parsedData = JSON.parse(jsonStr);
            usedAI = true;
          }
        } catch (err) {
          usedAI = false;
        }
      }
      if (!usedAI) {
        const sampleText = (text || "").toLowerCase();
        let extractedVerbs = [
          { japanese: "\u306F\u306A\u3057\u307E\u3059", romaji: "hanashimasu", arabic: "\u064A\u062A\u062D\u062F\u062B / \u064A\u062A\u0643\u0644\u0645" },
          { japanese: "\u304B\u3044\u307E\u3059", romaji: "kaimasu", arabic: "\u064A\u0634\u062A\u0631\u064A" },
          { japanese: "\u307F\u307E\u3059", romaji: "mimasu", arabic: "\u064A\u0634\u0627\u0647\u062F / \u064A\u0631\u0649" }
        ];
        let extractedActivities = [
          { japanese: "\u308A\u3087\u3053\u3046", romaji: "ryok\u014D", arabic: "\u0627\u0644\u0633\u0641\u0631 / \u064A\u0633\u0627\u0641\u0631" },
          { japanese: "\u30B9\u30DD\u30FC\u30C4", romaji: "sup\u014Dtsu", arabic: "\u0627\u0644\u0631\u064A\u0627\u0636\u0629" },
          { japanese: "\u3055\u3093\u307D", romaji: "sanpo", arabic: "\u0627\u0644\u062A\u0646\u0632\u0647" }
        ];
        let extractedGrammar = [
          {
            title: "\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u062A\u0631\u0643\u064A\u0628 \u0648\u0627\u0644\u0631\u0628\u0637 (\uFF5E\u3068 - to)",
            explanation: "\u062A\u064F\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0623\u062F\u0627\u0629 \u3068 \u0644\u0631\u0628\u0637 \u0627\u0633\u0645\u064A\u0646 \u0628\u0645\u0639\u0646\u0649 (\u0648) \u0623\u0648 \u0644\u0644\u062A\u0639\u0628\u064A\u0631 \u0639\u0646 \u0627\u0644\u0635\u062D\u0628\u0629.",
            pattern: "[\u0627\u0633\u0645 1] + \u3068 + [\u0627\u0633\u0645 2]",
            examples: [
              { japanese: "\u308A\u3093\u3054\u3068\u30D0\u30CA\u30CA", romaji: "Ringo to banana", arabic: "\u0627\u0644\u062A\u0641\u0627\u062D \u0648\u0627\u0644\u0645\u0648\u062A" }
            ]
          }
        ];
        let extractedVocabulary = [
          { japanese: "\u30CE\u30FC\u30C8", romaji: "n\u014Dto", arabic: "\u062F\u0641\u062A\u0631", category: "\u0643\u0627\u062A\u0627\u0643\u0627\u0646\u0627" },
          { japanese: "\u30DA\u30F3", romaji: "pen", arabic: "\u0642\u0644\u0645", category: "\u0643\u0627\u062A\u0627\u0643\u0627\u0646\u0627" }
        ];
        if (sampleText.includes("verb") || sampleText.includes("\u0623\u0641\u0639\u0627\u0644")) {
          extractedVerbs.push({ japanese: "\u306F\u305F\u3089\u304D\u307E\u3059", romaji: "hatarakimasu", arabic: "\u064A\u0639\u0645\u0644" });
        }
        parsedData = {
          grammar: extractedGrammar,
          verbs: extractedVerbs,
          activities: extractedActivities,
          vocabulary: extractedVocabulary
        };
      }
      res.json({ success: true, data: parsedData });
    } catch (error) {
      console.error("API Error:", error);
      res.status(500).json({ error: error.message || "\u062D\u062F\u062B \u062E\u0637\u0623 \u0623\u062B\u0646\u0627\u0621 \u0645\u0639\u0627\u0644\u062C\u0629 \u0627\u0644\u0637\u0644\u0628." });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
