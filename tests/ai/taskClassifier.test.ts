import {classifyTask} from "../../src/features/ai/taskClassifier";

describe("task classification", () => {
  test("detects website generation", () => expect(classifyTask("Build a website for my bakery")).toBe("website_build"));
  test("detects a website edit", () => expect(classifyTask("Make the website header blue")).toBe("website_edit"));
  test("detects debugging", () => expect(classifyTask("Fix this TypeError stack trace")).toBe("debug"));
  test("detects general explanation", () => expect(classifyTask("Explain how promises work")).toBe("explain"));
  test("defaults safely", () => expect(classifyTask("Hello there")).toBe("general"));
});
