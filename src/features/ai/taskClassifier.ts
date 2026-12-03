export type TaskType =
  | "website_build" | "website_edit" | "debug" | "code_review"
  | "code" | "explain" | "github" | "file" | "general";

const WEBSITE_TARGET = /\b(website|web site|webpage|web page|landing page|portfolio|storefront|online store|e-?commerce site|web app|site)\b/;

export function classifyTask(input: string): TaskType {
  const text = input.trim().toLowerCase();
  if (!text) return "general";
  if (/\b(github|repository|repo|commit|branch|pull request|push to remote)\b/.test(text)) return "github";
  if (/\b(debug|error|exception|stack trace|crash|not working|fix the bug|failing test)\b/.test(text)) return "debug";
  if (/\b(review|audit|security review|code quality|review this code)\b/.test(text)) return "code_review";
  if (/\b(build|create|make|design|generate|develop)\b/.test(text) && WEBSITE_TARGET.test(text)) return "website_build";
  if (/\b(change|update|modify|edit|restyle|add|fix|improve)\b/.test(text) && /\b(website|web page|webpage|site|html|css|component|header|navigation|landing page)\b/.test(text)) return "website_edit";
  if (/\b(file|folder|rename|delete|move|export)\b/.test(text) && !/\b(create|write|implement|build)\b.*\b(function|component|code|typescript|javascript|python)\b/.test(text)) return "file";
  if (/\b(create|write|implement|code|function|component|typescript|javascript|python|app|application)\b/.test(text)) return "code";
  if (/\b(explain|what does|how does|why does|walk me through|what is)\b/.test(text)) return "explain";
  return "general";
}
