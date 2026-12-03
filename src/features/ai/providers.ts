export type ProviderId = "openai" | "anthropic" | "gemini" | "openrouter";
export type ChatMessage = {role:"system"|"user"|"assistant";content:string};
export const PROVIDERS: Record<ProviderId,{label:string}> = {
  openai:{label:"OpenAI"},
  anthropic:{label:"Anthropic Claude"},
  gemini:{label:"Google Gemini"},
  openrouter:{label:"OpenRouter"},
};
