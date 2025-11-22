import { GoogleGenAI, Chat, GenerateContentResponse, Type } from "@google/genai";
import { Student, LessonPlan } from "../types";

// Initialize the API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Chat with the AI using gemini-3-pro-preview for complex reasoning and planning.
 */
export const createChatSession = () => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "Tu es un expert pédagogique en Éducation Physique et Sportive (EPS). Tu aides les professeurs à planifier, adapter et comprendre les activités sportives.",
    },
  });
};

export const sendMessageStream = async (chat: Chat, message: string) => {
  return await chat.sendMessageStream({ message });
};

/**
 * Generate a structured lesson plan using JSON schema
 */
export const generateLessonPlan = async (sport: string, level: string, duration: string, focus: string): Promise<LessonPlan | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Crée une séance d'EPS détaillée. Sport: ${sport}, Niveau: ${level}, Durée: ${duration}, Objectif: ${focus}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            level: { type: Type.STRING },
            objective: { type: Type.STRING },
            materialsNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
            warmup: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                duration: { type: Type.STRING },
                description: { type: Type.STRING },
                drills: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "duration", "description", "drills"]
            },
            mainActivity: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                duration: { type: Type.STRING },
                description: { type: Type.STRING },
                drills: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "duration", "description", "drills"]
            },
            cooldown: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                duration: { type: Type.STRING },
                description: { type: Type.STRING },
                drills: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "duration", "description", "drills"]
            }
          },
          required: ["topic", "level", "objective", "materialsNeeded", "warmup", "mainActivity", "cooldown"]
        }
      }
    });

    let text = response.text;
    if (!text) return null;

    // Sanitize input: remove markdown code blocks if present
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');

    return JSON.parse(text) as LessonPlan;
  } catch (error) {
    console.error("Error generating lesson plan:", error);
    return null;
  }
};

/**
 * Generate a student evaluation comment
 */
export const generateStudentEvaluation = async (student: Student, context: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Rédige un commentaire trimestriel concis (max 50 mots) pour un bulletin scolaire en EPS.
    Élève: ${student.name}
    Assiduité: ${student.attendance}%
    Note moyenne: ${student.performance}/20
    Contexte de la classe: ${context}
    Ton: Encouragement professionnel.`
  });
  return response.text || "Impossible de générer le commentaire.";
};

/**
 * Generate an image from scratch using gemini-2.5-flash-image
 */
export const generateImage = async (prompt: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        // No responseMimeType for nano banana models
      }
    });

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

/**
 * Edit an image based on a text prompt using gemini-2.5-flash-image.
 */
export const editImageWithPrompt = async (base64Image: string, prompt: string): Promise<string | null> => {
  try {
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};