
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";

// Always use named parameter for apiKey and use process.env.API_KEY directly.
const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateChatResponse = async (
  prompt: string,
  image?: string,
  onChunk?: (chunk: string) => void,
  useReasoning: boolean = false
) => {
  const ai = getAIClient();
  // Use gemini-3-pro-preview for complex reasoning tasks, otherwise gemini-3-flash-preview.
  const model = useReasoning ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
  
  const contents: any[] = [];
  if (image) {
    contents.push({
      inlineData: {
        mimeType: 'image/png',
        data: image.split(',')[1]
      }
    });
  }
  contents.push({ text: prompt });

  const config: any = {
    tools: [{ googleSearch: {} }],
  };

  if (useReasoning) {
    // thinkingBudget is only available for Gemini 3 and 2.5 series.
    config.thinkingConfig = { thinkingBudget: 4000 };
  }

  try {
    const streamResponse = await ai.models.generateContentStream({
      model,
      contents: { parts: contents },
      config
    });

    let fullText = '';
    let groundingSources: any[] = [];

    for await (const chunk of streamResponse) {
      // Access the .text property directly from the chunk (GenerateContentResponse).
      const text = chunk.text || '';
      fullText += text;
      if (onChunk) onChunk(text);

      // Extract website URLs from grounding metadata when googleSearch is used.
      const metadata = chunk.candidates?.[0]?.groundingMetadata;
      if (metadata?.groundingChunks) {
        groundingSources = metadata.groundingChunks
          .filter((c: any) => c.web)
          .map((c: any) => ({
            title: c.web.title,
            uri: c.web.uri
          }));
      }
    }

    return { text: fullText, groundingSources };
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string, aspectRatio: "1:1" | "16:9" | "9:16" = "1:1") => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: { aspectRatio }
      }
    });

    // Iterate through all parts to find the image part.
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned");
  } catch (error) {
    console.error("Gemini Image Error:", error);
    throw error;
  }
};

export const textToSpeech = async (text: string, voice: string = 'Kore') => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    // The audio bytes returned by the API is raw PCM data.
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("Audio generation failed");
    return base64Audio;
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
};
