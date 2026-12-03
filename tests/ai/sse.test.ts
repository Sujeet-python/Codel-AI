import {parseSseBlock, parseSseText} from "../../src/features/ai/sse";

describe("SSE parsing", () => {
  test("parses named events and joins multi-line data", () => {
    expect(parseSseBlock("event: content_block_delta\ndata: {\"delta\":\ndata: \"hello\"}")).toEqual({
      event: "content_block_delta",
      data: "{\"delta\":\n\"hello\"}"
    });
  });
  test("parses CRLF separated events", () => {
    const events = parseSseText("data: one\r\n\r\ndata: two\r\n\r\n");
    expect(events.map((event) => event.data)).toEqual(["one", "two"]);
  });
  test("ignores comments and empty events", () => {
    expect(parseSseBlock(": keepalive\nevent: ping")).toBeNull();
  });
  test("preserves event identifiers", () => {
    expect(parseSseBlock("id: 7\ndata: payload")).toEqual({event:"message",id:"7",data:"payload"});
  });
});
