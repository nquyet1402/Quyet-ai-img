import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize the client
// Note: In a real production app, you might handle the key differently or via backend proxy.
const ai = new GoogleGenAI({ apiKey });

export const generateImageWithGemini = async (
  prompt: string,
  aspectRatio: AspectRatio
): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
        },
      },
    });

    // Parse the response to find the image part
    if (response.candidates && response.candidates.length > 0) {
      const parts = response.candidates[0].content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData && part.inlineData.data) {
            return part.inlineData.data;
          }
        }
      }
    }

    throw new Error("No image data found in the response.");
  } catch (error: any) {
    console.error("Gemini Image Generation Error:", error);
    throw new Error(error.message || "Failed to generate image.");
  }
};

export const generatePythonSnippet = (prompt: string, aspectRatio: AspectRatio): string => {
  // Escape single quotes in prompt for the python string
  const safePrompt = prompt.replace(/'/g, "\\'");
  
  return `import os
from google import genai

client = genai.Client(api_key=os.environ['API_KEY'])

response = client.models.generate_content(
    model='gemini-2.5-flash-image',
    contents='${safePrompt}',
    config={
        'image_config': {
            'aspect_ratio': '${aspectRatio}'
        }
    }
)

for part in response.candidates[0].content.parts:
    if part.inline_data:
        # Save the image to a file
        with open('output_image.png', 'wb') as f:
            f.write(part.inline_data.data)
        print("Image saved to output_image.png")
`;
};