import {ProviderId, ChatMessage} from "./providers";
import {getProviderKey} from "./keys";
import {readSseEvents} from "./sse";

export type ProviderUsage = {inputTokens?: number; outputTokens?: number; totalTokens?: number};
export type ProviderStreamEvent = {delta?: string; usage?: ProviderUsage; finishReason?: string};
export type ProviderModel = {id: string; name: string; contextLength?: number; inputModalities?: string[]; outputModalities?: string[]};

function endpoint(provider: ProviderId) {
  if (provider === "openai") return "https://api.openai.com/v1";
  if (provider === "openrouter") return "https://openrouter.ai/api/v1";
  if (provider === "anthropic") return "https://api.anthropic.com/v1";
  return "https://generativelanguage.googleapis.com/v1beta";
}

function authHeaders(provider: ProviderId, key: string): Record<string,string> {
  if (provider === "anthropic") return {"Content-Type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01"};
  if (provider === "gemini") return {"Content-Type":"application/json","x-goog-api-key":key};
  return {"Content-Type":"application/json",Authorization:"Bearer "+key};
}

function providerError(status: number): Error {
  if (status === 401 || status === 403) return new Error("The provider rejected this key or its permissions. Check the key and account access in Settings.");
  if (status === 404) return new Error("The provider could not find that model or endpoint. Check the model ID.");
  if (status === 413) return new Error("The request is too large for the selected provider or model.");
  if (status === 429) return new Error("The provider rate limit or account quota was reached. Wait and try again.");
  if (status >= 500) return new Error("The provider is temporarily unavailable. Try again later.");
  return new Error("The provider request failed with HTTP " + status + ".");
}

function requestBody(provider: ProviderId, model: string, messages: ChatMessage[], stream: boolean) {
  if (provider === "openai" || provider === "openrouter") {
    return {model, messages, stream, ...(stream ? {stream_options:{include_usage:true}} : {})};
  }
  if (provider === "anthropic") {
    return {
      model, max_tokens: 4096, stream,
      system: messages.filter((item) => item.role === "system").map((item) => item.content).join("\n"),
      messages: messages.filter((item) => item.role !== "system"),
    };
  }
  return {
    contents: messages.filter((item) => item.role !== "system").map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{text:item.content}],
    })),
    systemInstruction: {parts:[{text:messages.filter((item) => item.role === "system").map((item) => item.content).join("\n")}]},
  };
}

export async function requestCompletion(
  provider: ProviderId,
  model: string,
  messages: ChatMessage[],
  signal?: AbortSignal,
): Promise<string> {
  const key = await getProviderKey(provider);
  if (!key) throw new Error("Add an API key for this provider in Settings first.");
  let url = endpoint(provider);
  if (provider === "openai" || provider === "openrouter") url += "/chat/completions";
  if (provider === "anthropic") url += "/messages";
  if (provider === "gemini") url += "/models/" + encodeURIComponent(model) + ":generateContent";
  const response = await fetch(url, {
    method:"POST", headers:authHeaders(provider,key),
    body:JSON.stringify(requestBody(provider,model,messages,false)), signal,
  });
  if (!response.ok) throw providerError(response.status);
  const data = await response.json();
  const answer = provider === "anthropic"
    ? data.content?.filter((part: any) => part.type === "text").map((part: any) => part.text).join("\n")
    : provider === "gemini"
      ? data.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("")
      : data.choices?.[0]?.message?.content;
  if (typeof answer !== "string" || !answer.trim()) throw new Error("The provider returned an empty or unsupported response.");
  return answer;
}

export async function* streamCompletion(
  provider: ProviderId,
  model: string,
  messages: ChatMessage[],
  signal: AbortSignal,
): AsyncGenerator<ProviderStreamEvent> {
  const key = await getProviderKey(provider);
  if (!key) throw new Error("Add an API key for this provider in Settings first.");
  let url = endpoint(provider);
  if (provider === "openai" || provider === "openrouter") url += "/chat/completions";
  if (provider === "anthropic") url += "/messages";
  if (provider === "gemini") url += "/models/" + encodeURIComponent(model) + ":streamGenerateContent?alt=sse";
  const response = await fetch(url, {
    method:"POST", headers:authHeaders(provider,key),
    body:JSON.stringify(requestBody(provider,model,messages,true)), signal,
  });
  if (!response.ok) throw providerError(response.status);

  for await (const event of readSseEvents(response)) {
    if (event.data === "[DONE]") return;
    let data: any;
    try { data = JSON.parse(event.data); } catch { continue; }

    if (provider === "anthropic") {
      if (data.type === "content_block_delta" && data.delta?.type === "text_delta" && typeof data.delta.text === "string") {
        yield {delta:data.delta.text};
      }
      if (data.type === "message_start" && data.message?.usage) {
        yield {usage:{inputTokens:data.message.usage.input_tokens}};
      }
      if (data.type === "message_delta") {
        const usage = data.usage ? {outputTokens:data.usage.output_tokens} : undefined;
        yield {usage, finishReason:data.delta?.stop_reason ?? undefined};
      }
      continue;
    }

    if (provider === "gemini") {
      const delta = data.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("");
      const meta = data.usageMetadata;
      const usage = meta ? {
        inputTokens:meta.promptTokenCount,
        outputTokens:meta.candidatesTokenCount,
        totalTokens:meta.totalTokenCount,
      } : undefined;
      if (delta || usage) yield {delta:delta || undefined, usage};
      const finishReason = data.candidates?.[0]?.finishReason;
      if (finishReason) yield {finishReason};
      continue;
    }

    const delta = data.choices?.[0]?.delta?.content;
    const usageData = data.usage;
    const usage = usageData ? {
      inputTokens:usageData.prompt_tokens,
      outputTokens:usageData.completion_tokens,
      totalTokens:usageData.total_tokens,
    } : undefined;
    const finishReason = data.choices?.[0]?.finish_reason;
    if ((typeof delta === "string" && delta.length > 0) || usage || finishReason) {
      yield {delta:typeof delta === "string" ? delta : undefined, usage, finishReason:finishReason ?? undefined};
    }
  }
}

export async function listProviderModels(provider: ProviderId): Promise<ProviderModel[]> {
  const key = await getProviderKey(provider);
  if (!key) throw new Error("Add an API key for this provider in Settings first.");
  let url = endpoint(provider);
  if (provider === "openai") url += "/models";
  else if (provider === "openrouter") url += "/models";
  else if (provider === "anthropic") url += "/models?limit=100";
  else url += "/models";
  const response = await fetch(url, {headers:authHeaders(provider,key)});
  if (!response.ok) throw providerError(response.status);
  const data = await response.json();
  let models: ProviderModel[] = [];
  if (provider === "gemini") {
    models = (data.models ?? [])
      .filter((item: any) => (item.supportedGenerationMethods ?? []).includes("generateContent"))
      .map((item: any) => ({id:String(item.name ?? "").replace(/^models\//,""),name:item.displayName ?? item.name,contextLength:item.inputTokenLimit}));
  } else if (provider === "openrouter") {
    models = (data.data ?? []).map((item: any) => ({
      id:item.id, name:item.name ?? item.id, contextLength:item.context_length,
      inputModalities:item.architecture?.input_modalities, outputModalities:item.architecture?.output_modalities,
    }));
  } else {
    models = (data.data ?? []).map((item: any) => ({id:item.id,name:item.display_name ?? item.id,contextLength:item.max_input_tokens}));
  }
  return models.filter((item) => typeof item.id === "string" && item.id.length > 0).sort((a,b) => a.name.localeCompare(b.name));
}

export async function validateProviderKey(provider: ProviderId): Promise<void> {
  await listProviderModels(provider);
}
