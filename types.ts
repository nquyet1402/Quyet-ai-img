export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";

export interface GeneratedImage {
  id: string;
  prompt: string;
  base64: string;
  aspectRatio: AspectRatio;
  createdAt: number;
}

export interface GenerationConfig {
  prompt: string;
  aspectRatio: AspectRatio;
}

export interface PythonCodeParams {
  prompt: string;
  aspectRatio: AspectRatio;
}