import {normalizeProjectPath, validateProjectFiles} from "../../src/features/projects/pathSafety";

describe("project path validation", () => {
  test("accepts nested relative paths", () => {
    expect(normalizeProjectPath("src/components/Button.tsx")).toBe("src/components/Button.tsx");
  });
  test("normalizes Windows separators", () => {
    expect(normalizeProjectPath("src\\components\\App.tsx")).toBe("src/components/App.tsx");
  });
  test.each(["../secret.txt", "/etc/passwd", "C:\\Windows\\win.ini", "src/../../x", "a//b"])(
    "rejects unsafe path %s", (path) => {
      expect(() => normalizeProjectPath(path)).toThrow();
    }
  );
  test("rejects duplicate output paths", () => {
    expect(() => validateProjectFiles([
      {path:"index.html",content:"a"},{path:"index.html",content:"b"}
    ])).toThrow(/duplicate/i);
  });
  test("rejects too many files", () => {
    const files = Array.from({length:31},(_,i)=>({path:"f"+i+".txt",content:"x"}));
    expect(() => validateProjectFiles(files)).toThrow(/30 files/i);
  });
});
