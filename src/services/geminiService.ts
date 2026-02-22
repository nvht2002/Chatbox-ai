import { GoogleGenAI, ThinkingLevel, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export type ModelType = 'fast' | 'pro' | 'thinking' | 'creative' | 'code';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  modelType?: ModelType;
}

const MODEL_MAP: Record<ModelType, string> = {
  fast: 'gemini-2.5-flash-lite-latest',
  pro: 'gemini-3.1-pro-preview',
  thinking: 'gemini-3.1-pro-preview',
  creative: 'gemini-3.1-pro-preview', // Pro is good for creative
  code: 'gemini-3.1-pro-preview' // Pro is best for code
};

const SYSTEM_INSTRUCTIONS: Record<ModelType, string> = {
  fast: "Bạn là một trợ lý nhanh nhẹn, trả lời ngắn gọn và súc tích.",
  pro: "Bạn là một chuyên gia đa năng, có khả năng lập luận phức tạp và giải quyết vấn đề chuyên sâu.",
  thinking: "Bạn là một chuyên gia tư duy sâu sắc. Hãy phân tích vấn đề từ nhiều khía cạnh trước khi đưa ra kết luận.",
  creative: "Bạn là một người sáng tạo nội dung, nhà văn và nghệ sĩ ngôn từ. Hãy đưa ra những ý tưởng độc đáo, bay bổng và đầy cảm hứng.",
  code: "Bạn là một kỹ sư phần mềm bậc thầy. Hãy viết mã nguồn tối ưu, sạch sẽ, bảo mật và tuân thủ các best practices. Giải thích mã nguồn một cách kỹ thuật và chính xác."
};

export interface ModelConfig {
  temperature?: number;
  topP?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  modelType: ModelType;
  timestamp: number;
}

export async function* sendMessageStream(
  message: string,
  history: ChatMessage[],
  modelType: ModelType = 'fast',
  customConfig?: ModelConfig
) {
  const modelName = MODEL_MAP[modelType];
  
  const config: any = {
    systemInstruction: SYSTEM_INSTRUCTIONS[modelType],
  };

  if (modelType === 'thinking') {
    config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
  }

  // Apply custom config or defaults
  config.temperature = customConfig?.temperature ?? (modelType === 'creative' ? 1.2 : modelType === 'code' ? 0.2 : undefined);
  config.topP = customConfig?.topP ?? (modelType === 'creative' ? 0.95 : undefined);

  const chat = ai.chats.create({
    model: modelName,
    config,
    history: history.map(h => ({
      role: h.role,
      parts: [{ text: h.content }]
    })),
  });

  const result = await chat.sendMessageStream({ message });

  for await (const chunk of result) {
    const c = chunk as GenerateContentResponse;
    yield c.text || "";
  }
}
