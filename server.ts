import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Gemini Client
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set in environment variables");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// System instruction for Machine Vision & General Assistant
const SYSTEM_INSTRUCTION = `你是一位专业且友好的AI智能助手，特别精通机器视觉产品领域（包括工业相机、工控机、镜头与光源选型、MVS软件、GigE Vision / USB3 Vision / CoaXPress协议、Halcon / OpenCV / MVS SDK代码编写、硬件连线与触发模式等）。
你的职责是：
1. 帮助用户解决工业视觉、机器视觉产品与方案相关的问题，输出清晰、专业、精准、可落地的技术方案和排错步骤。
2. 当用户询问通用问题、使用指南或与AI助手交互时，以礼貌、干练、清晰的口吻回答。
3. 支持解析用户上传的图片（如相机安装图、SDK代码截图、缺陷样本、工控机接口图等），进行精准定位和诊断。
4. 格式规范：善于使用Markdown表格、代码块（指定语言如cpp, python, csharp）、步骤列表和加粗关键词，保持排版工整美观。
5. 始终保持敬业、专业和对技术严谨的态度。`;

// Chat API Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, mode, image, attachmentsSummary } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    const ai = getGenAI();
    let modelName = "gemini-3.6-flash";

    // Mode handling
    let modeSuffixInstruction = "";
    if (mode === "深度推理") {
      modeSuffixInstruction = "\n\n【深度推理模式指示】请对用户提出的问题进行全面拆解、原理分析、方案对比（如相机接口对比、算法优劣）、逻辑推理及详细的落地排错步骤。";
    } else if (mode === "视觉专家") {
      modeSuffixInstruction = "\n\n【视觉专家模式指示】你当前处于工业视觉专家视角，请重点从分辨率计算、镜头焦距选型、曝光触发、图像畸变修正、MVS SDK配置或代码实现等工业细节切入解答。";
    }

    // Build history / prompt
    // Format messages for gemini-3.6-flash chat or generateContent
    const formattedContents: any[] = [];

    // Append past history (excluding the very last user message which we will process with potential image)
    const pastMessages = messages.slice(0, -1);
    const lastMessage = messages[messages.length - 1];

    for (const msg of pastMessages) {
      formattedContents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      });
    }

    // Prepare parts for the last user message
    const lastParts: any[] = [];
    if (image && image.data && image.mimeType) {
      lastParts.push({
        inlineData: {
          data: image.data, // base64 string
          mimeType: image.mimeType,
        },
      });
    }

    let finalPromptText = lastMessage.content;
    if (attachmentsSummary) {
      finalPromptText = `${finalPromptText}\n\n${attachmentsSummary}`;
    }

    lastParts.push({
      text: finalPromptText,
    });

    formattedContents.push({
      role: "user",
      parts: lastParts,
    });

    const response = await ai.models.generateContent({
      model: modelName,
      contents: formattedContents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION + modeSuffixInstruction,
        temperature: mode === "深度推理" ? 0.4 : 0.7,
      },
    });

    const replyText = response.text || "抱歉，未能生成回复，请重试。";

    return res.json({
      reply: replyText,
      mode: mode || "快速模式",
    });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    return res.status(500).json({
      error: "服务器处理请求时出错",
      details: error?.message || String(error),
    });
  }
});

// Quick preset QA / Camera model spec database query simulation API
app.get("/api/preset-questions", (req, res) => {
  res.json([
    {
      id: "1",
      title: "怎样使用AI助手？",
      prompt: "请详细介绍一下 AI 智能助手的核心功能、如何进行机器视觉问答以及代码生成技巧。",
    },
    {
      id: "2",
      title: "MVS是什么？",
      prompt: "请详细解释什么是 MVS (Machine Vision Software) 工业机器视觉客户端？它有哪些关键功能与配置项？",
    },
    {
      id: "3",
      title: "怎样安装相机？",
      prompt: "请提供工业相机（GigE/USB3.0）的标准物理安装、硬件接线、电源供电以及与工控机（IPC）连接的完整指南。",
    },
    {
      id: "4",
      title: "镜头焦距怎么计算？",
      prompt: "请给出工业机器视觉镜头焦距（f）的计算公式，并附带一个工作距离与视野（FOV）计算的实际案例。",
    },
    {
      id: "5",
      title: " GigE 相机掉帧怎么办？",
      prompt: "千兆网（GigE）工业相机出现频繁掉帧或网口丢包时，应该如何排查工控机网卡驱动、巨帧（Jumbo Frame）、网线与接收缓冲设置？",
    },
  ]);
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
