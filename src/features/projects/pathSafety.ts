export const MAX_PROJECT_FILE_BYTES = 128 * 1024;
export const MAX_PROJECT_FILES = 30;
export const MAX_PROJECT_TOTAL_BYTES = 1024 * 1024;

export function normalizeProjectPath(input: unknown): string {
  if (typeof input !== "string" || input.trim().length === 0) {
    throw new Error("A non-empty relative file path is required.");
  }
  if (input.length > 240 || input.includes("\0")) {
    throw new Error("The file path is too long or contains invalid characters.");
  }
  const path = input.replace(/\\/g, "/").trim();
  if (path.startsWith("/") || /^[a-zA-Z]:/.test(path) || path.startsWith("//")) {
    throw new Error("Absolute paths are not allowed in a project.");
  }
  const parts = path.split("/");
  if (parts.some((part) => !part || part === "." || part === "..")) {
    throw new Error("The file path contains an invalid directory segment.");
  }
  if (parts.some((part) => /[<>:"|?*\u0000-\u001f]/.test(part))) {
    throw new Error("The file path contains unsupported characters.");
  }
  return parts.join("/");
}

export function validateProjectFiles(
  files: Array<{ path: unknown; content: unknown }>,
): Array<{ path: string; content: string }> {
  if (!Array.isArray(files) || files.length === 0 || files.length > MAX_PROJECT_FILES) {
    throw new Error("A project must contain between 1 and 30 files.");
  }
  const seen = new Set<string>();
  let totalBytes = 0;
  return files.map((file) => {
    const path = normalizeProjectPath(file.path);
    if (typeof file.content !== "string") {
      throw new Error("Every project file must contain text.");
    }
    const bytes = new TextEncoder().encode(file.content).length;
    if (bytes > MAX_PROJECT_FILE_BYTES) {
      throw new Error("A generated file is larger than the 128 KB limit.");
    }
    totalBytes += bytes;
    if (totalBytes > MAX_PROJECT_TOTAL_BYTES) {
      throw new Error("The generated project is larger than the 1 MB limit.");
    }
    if (seen.has(path)) {
      throw new Error("The generated project contains duplicate file paths.");
    }
    seen.add(path);
    return { path, content: file.content };
  });
}
