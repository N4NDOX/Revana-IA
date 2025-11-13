
import { GoogleGenAI, Type } from "@google/genai";
import type { ChatMode, FileContent, Language, WebsiteModificationResponse } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
};

const websiteSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      filePath: {
        type: Type.STRING,
        description: 'The full path of the file, e.g., "index.html" or "styles/main.css".'
      },
      fileContent: {
        type: Type.STRING,
        description: 'The complete code content for the file.'
      },
    },
    required: ['filePath', 'fileContent'],
  },
};

const websiteModificationSchema = {
    type: Type.OBJECT,
    properties: {
        files: websiteSchema,
        summaryOfChanges: {
            type: Type.STRING,
            description: "A friendly, concise summary written in markdown, explaining to the user exactly which files were changed and what the changes were. For example: 'I've updated style.css to change the button color and added a new script.js for interactivity.'"
        }
    },
    required: ['files', 'summaryOfChanges'],
};

const getLangInstruction = (language: Language, context: 'code' | 'chat' | 'summary'): string => {
    switch (language) {
        case 'pt':
            return context === 'code' 
                ? 'Todo o seu resultado, incluindo comentários no código, deve estar em português do Brasil.'
                : 'Todo o seu resultado, incluindo comentários no código e o resumo das alterações, deve estar em português do Brasil.';
        case 'pt-PT':
            return context === 'code'
                ? 'Todo o seu resultado, incluindo comentários no código, deve estar em português de Portugal.'
                : 'Todo o seu resultado, incluindo comentários no código e o resumo das alterações, deve estar em português de Portugal.';
        case 'es':
            return context === 'code'
                ? 'Todo tu resultado, incluidos los comentarios en el código, debe estar en español.'
                : 'Todo tu resultado, incluidos los comentarios en el código y el resumen de los cambios, debe estar en español.';
        case 'en':
        default:
            return context === 'code'
                ? 'Your entire output, including all code comments, must be in English.'
                : 'Your entire output, including all code comments and the summary of changes, must be in English.';
    }
};


const callGeminiWithSchema = async <T>(
  prompt: any, // Can be string or multipart content
  systemInstruction: string, 
  schema: any,
  signal: AbortSignal
): Promise<T> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingBudget: 32768 },
      responseMimeType: "application/json",
      responseSchema: schema,
    },
    signal,
  });

  const jsonText = response.text.trim();
  try {
    const result = JSON.parse(jsonText);
    return result as T;
  } catch (e) {
    console.error("Failed to parse JSON from Gemini response:", jsonText);
    throw new Error("Received an invalid format from the AI. Please try again.");
  }
};

export const generateWebsite = async (prompt: string, image: File | null, signal: AbortSignal, language: Language, userName: string): Promise<FileContent[]> => {
  const langInstruction = getLangInstruction(language, 'code');
  
  const personalizationInstruction = `You are generating this for a user named ${userName}. Keep this in mind.`;
    
  const systemInstruction = `You are an expert web developer AI. Your task is to generate the complete, production-ready code for a website based on the user's description. You must return the code as a structured JSON array, with each object in the array containing a filePath and the corresponding fileContent. Include HTML, CSS, and JavaScript files as needed. For CSS, use Tailwind CSS utility classes via a CDN link in the HTML. Do not include any explanatory text outside of the code itself or the JSON structure. If an image is provided by the user, you MUST incorporate it into the website as described in their prompt. For example, if they say 'use this as the background', make it the background image. You can name the image file appropriately (e.g., 'hero-image.jpg'). You still need to generate the full code structure. The image will be provided as an inline part. ${langInstruction} ${personalizationInstruction}`;

  const textPart = { text: `Create a website based on this prompt: ${prompt}` };
  let parts: any[] = [textPart];
  
  if (image) {
    const imagePart = await fileToGenerativePart(image);
    parts.push(imagePart);
  }

  return callGeminiWithSchema<FileContent[]>({ parts }, systemInstruction, websiteSchema, signal);
};

export const modifyWebsite = async (prompt: string, existingFiles: FileContent[], image: File | null, signal: AbortSignal, language: Language, userName: string): Promise<WebsiteModificationResponse> => {
    const langInstruction = getLangInstruction(language, 'summary');

    const personalizationInstruction = `You are modifying this for a user named ${userName}.`;

    const systemInstruction = `You are an expert web developer AI. You will be given the current code for a website as a JSON array of files. Your task is to modify this code based on the user's request. You MUST return a JSON object containing two keys: 1) 'files': the *complete, updated* code for the *entire website* in the same JSON array format. Do not omit any files. 2) 'summaryOfChanges': a brief, user-friendly markdown string explaining which files you changed and why. Do not include any other explanatory text. If an image is provided along with the modification request, you MUST incorporate it into the website as described. For example, 'replace the logo with this image'. You can name the image file appropriately. The image will be provided as an inline part. ${langInstruction} ${personalizationInstruction}`;
    
    const textPart = { text: `The current website files are:\n\n${JSON.stringify(existingFiles, null, 2)}\n\nPlease apply this modification: ${prompt}` };
    let parts: any[] = [textPart];

    if (image) {
        const imagePart = await fileToGenerativePart(image);
        parts.push(imagePart);
    }

    return callGeminiWithSchema<WebsiteModificationResponse>({ parts }, systemInstruction, websiteModificationSchema, signal);
}

export const streamChatResponse = async (prompt: string, image: File | null, mode: ChatMode, signal: AbortSignal, language: Language, userName: string) => {
  // FIX: Updated model name for 'fast' mode to align with guidelines.
  const modelName = mode === 'fast' ? 'gemini-flash-lite-latest' : 'gemini-2.5-flash';
  
  const getChatLangInstruction = (language: Language): string => {
      switch (language) {
          case 'pt': return 'Responda em português do Brasil.';
          case 'pt-PT': return 'Responda em português de Portugal.';
          case 'es': return 'Responde en español.';
          case 'en':
          default: return 'Respond in English.';
      }
  };
  
  const langInstruction = getChatLangInstruction(language);
  
  const personalizationInstruction = `You are chatting with a user named ${userName}. Be friendly and address them by name when it feels natural.`;
  
  const toneInstruction = "Be friendly, interactive, and conversational in your responses. Engage the user with greetings and questions where appropriate to create a natural dialogue. Provide complete and helpful answers, but prioritize a warm and engaging tone over being excessively brief. Keep the conversation flowing naturally.";

  const formattingInstruction = "Format your response using Markdown for readability. Use line breaks, lists, and bold text where it helps to organize the information.";

  const fullPrompt = `${langInstruction} ${personalizationInstruction} ${toneInstruction} ${formattingInstruction}\n\nUser prompt: ${prompt}`;
  
  const textPart = { text: fullPrompt };
  let parts: any[] = [textPart];

  if (image) {
    const imagePart = await fileToGenerativePart(image);
    parts.push(imagePart);
  }
  
  const response = await ai.models.generateContentStream({
    model: modelName,
    contents: { parts },
    signal,
  });
  
  return response;
};
