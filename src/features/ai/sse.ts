export type SseEvent = { event: string; data: string; id?: string };

export function parseSseBlock(block: string): SseEvent | null {
  let event = "message";
  let id: string | undefined;
  const data: string[] = [];
  for (const line of block.split(/\r?\n/)) {
    if (!line || line.startsWith(":")) continue;
    const colon = line.indexOf(":");
    const field = colon < 0 ? line : line.slice(0, colon);
    let value = colon < 0 ? "" : line.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") event = value;
    else if (field === "id") id = value;
    else if (field === "data") data.push(value);
  }
  if (!data.length) return null;
  return { event, data: data.join("\n"), ...(id ? { id } : {}) };
}

export function parseSseText(input: string): SseEvent[] {
  const normalized = input.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  return normalized
    .split("\n\n")
    .map(parseSseBlock)
    .filter((event): event is SseEvent => event !== null);
}

export async function* readSseEvents(response: Response): AsyncGenerator<SseEvent> {
  const body = response.body;
  if (!body || typeof body.getReader !== "function") {
    throw new Error("This runtime does not expose a readable response stream.");
  }
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let pendingCarriageReturn = false;
  try {
    while (true) {
      const result = await reader.read();
      let chunk = decoder.decode(result.value, { stream: !result.done });
      if (pendingCarriageReturn) chunk = "\r" + chunk;
      pendingCarriageReturn = !result.done && chunk.endsWith("\r");
      if (pendingCarriageReturn) chunk = chunk.slice(0, -1);
      buffer += chunk.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const block = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const event = parseSseBlock(block);
        if (event) yield event;
        boundary = buffer.indexOf("\n\n");
      }
      if (result.done) {
        if (pendingCarriageReturn) buffer += "\n";
        const finalEvent = parseSseBlock(buffer);
        if (finalEvent) yield finalEvent;
        return;
      }
    }
  } catch (error) {
    try { await reader.cancel(); } catch { /* The request may already be closed. */ }
    throw error;
  } finally {
    try { reader.releaseLock(); } catch { /* Ignore a reader already released by the runtime. */ }
  }
}
