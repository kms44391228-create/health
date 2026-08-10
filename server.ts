import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ limit: "25mb", extended: true }));

  const PORT = 3000;

  const getGeminiClient = () => {
    if (!process.env.GEMINI_API_KEY) return null;
    return new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      time: new Date().toISOString(),
    });
  });

  // AI Weight Loss Body Transformation API Route
  app.post("/api/ai/transform-body", async (req, res) => {
    try {
      const { imageBase64, weightLossKg, targetWeightKg, gender, stageName } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          success: false,
          error: "GEMINI_KEY_NOT_CONFIGURED",
          message: "Gemini API 키가 준비되지 않아 로컬 인공지능 캔버스 조형 엔진으로 렌더링합니다.",
        });
      }

      if (!imageBase64) {
        return res.status(400).json({ error: "이미지 데이터가 누락되었습니다." });
      }

      // Format Base64 string
      let mimeType = "image/jpeg";
      let base64Data = imageBase64;
      if (imageBase64.includes(";base64,")) {
        const parts = imageBase64.split(";base64,");
        mimeType = parts[0].replace("data:", "") || "image/jpeg";
        base64Data = parts[1];
      }

      const promptText = `This is a portrait or body photo of a ${gender || 'person'}. Generate a realistic post-weight-loss transformation photo of the exact same person who has lost ${weightLossKg || 5}kg (reaching a fit target weight of ${targetWeightKg || 60}kg).
Requirements:
1. Keep the exact identity, facial structure, skin tone, hair style, gender, and clothing style of the person in the photo.
2. Make their waist and body significantly slimmer, tighter, and more athletic according to the ${weightLossKg}kg weight loss.
3. Reduce facial fat to show a clearer jawline and cheeks with a healthy glow.
4. If full body or torso is visible, show a flatter abdomen with natural muscle definition.
5. Produce a high quality photo representing stage: "${stageName || 'Weight Loss Transformation'}".`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: promptText,
            },
          ],
        },
      });

      let transformedImageUrl: string | null = null;
      let descriptionText: string | null = null;

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            const resMime = part.inlineData.mimeType || "image/png";
            transformedImageUrl = `data:${resMime};base64,${part.inlineData.data}`;
          } else if (part.text) {
            descriptionText = part.text;
          }
        }
      }

      if (transformedImageUrl) {
        return res.json({
          success: true,
          transformedImageUrl,
          descriptionText,
        });
      } else {
        return res.json({
          success: false,
          error: "NO_IMAGE_RETURNED",
          descriptionText,
        });
      }
    } catch (err: any) {
      console.error("AI Transform Body API Error:", err);
      return res.json({
        success: false,
        error: err.message || "AI 생성 실패",
      });
    }
  });

  // Vite middleware for development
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
