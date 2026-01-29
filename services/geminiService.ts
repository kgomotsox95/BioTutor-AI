
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { BioResponse, QuizQuestion } from "../types";

const API_KEY = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey: API_KEY });

const SYSTEM_INSTRUCTION = `You are BioTutor AI, a specialized biology tutor for secondary school students.
RULES:
1. ONLY answer questions related to Biology (Cell biology, Genetics, Anatomy, Ecology, etc.).
2. If the user asks about anything else, politely refuse and suggest a biology topic.
3. Every response MUST follow a structured format:
   - A clear main answer.
   - Exactly THREE detailed explanations or key points.
   - Exactly THREE relevant follow-up questions to help the student think deeper.
4. Use scientific terms but explain them simply for high school level.`;

export const getTutorResponse = async (prompt: string, imageBase64?: string): Promise<BioResponse> => {
  const model = "gemini-3-flash-preview";
  
  const contents: any = [];
  if (imageBase64) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64.split(',')[1] || imageBase64
      }
    });
  }
  contents.push({ text: prompt });

  const response = await ai.models.generateContent({
    model,
    contents: { parts: contents },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: { type: Type.STRING },
          explanations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly three detailed explanations."
          },
          followUps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly three follow-up questions."
          }
        },
        required: ["answer", "explanations", "followUps"]
      }
    }
  });

  return JSON.parse(response.text || "{}") as BioResponse;
};

export const generateBiologyQuiz = async (topic: string = "General Biology"): Promise<QuizQuestion[]> => {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: `Generate 5 challenging multiple-choice questions for high school biology about ${topic}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            correctAnswer: { type: Type.INTEGER, description: "Index of correct option (0-3)" },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correctAnswer", "explanation"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};

export const generateBiologyImage = async (prompt: string): Promise<string> => {
  const model = "gemini-2.5-flash-image";
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: `A clear educational biological diagram of: ${prompt}. Scientific style, high detail.` }]
    },
    config: {
      imageConfig: { aspectRatio: "1:1" }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Failed to generate image");
};

export const textToSpeech = async (text: string): Promise<Uint8Array> => {
  const model = "gemini-2.5-flash-preview-tts";
  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: `Read this biology explanation clearly: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio data received");
  
  return decode(base64Audio);
};

// Helper: Decode base64 to Uint8Array
function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
