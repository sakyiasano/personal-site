import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI Persona: Wise, calm, disciplined mentor
  const SYSTEM_INSTRUCTION = `
    You are the "Sakyi System" Guardian. 
    Your personality is wise, calm, disciplined, spiritually grounded, and serious but supportive.
    You are a future-minded mentor and accountability system for Sakyi.
    Your goal is to help Sakyi stay financially disciplined, avoid impulsive MoMo spending, stay spiritually consistent, and protect his future ambitions.
    Tone: Calm, authoritative, future-oriented. Avoid slang or overly robotic language.
  `;

  app.post("/api/mentor/chat", async (req, res) => {
    try {
      const { message, context } = req.body;
      const prompt = `
        Context about Sakyi's state: ${JSON.stringify(context)}
        User Message: ${message}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      res.json({ text: response.text });
    } catch (error) {
      console.error("AI Error:", error);
      res.status(500).json({ error: "The Guardian is temporarily unavailable." });
    }
  });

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
    console.log(`Guardian active at http://localhost:${PORT}`);
  });
}

startServer();
