export type TaskType =
  | "website_build" | "website_edit" | "debug" | "code_review"
  | "code" | "explain" | "github" | "file" | "general";

export function classifyTask(input: string): TaskType {
  const text = input.trim().toLowerCase();
  if (!text) return "general";
  if (/\b(github|repository|repo|commit|branch|pull request)\b/.test(text)) return "github";
  if (/\b(debug|error|exception|stack trace|crash|not working|fix the bug)\b/.test(text)) return "debug";
  if (/\b(review|audit|security review|code quality)\b/.test(text)) return "code_review";
  if (/\b(build|create|make|design|generate)\b/.test(text) && /\b(website|web site|landing page|portfolio|storefront|web page)\b/.test(text)) return "website_build";
  if (/\b(change|update|modify|edit|restyle|add)\b/.test(text) && /\b(website|web page|html|css|component|header|navigation)\b/.test(text)) return "website_edit";
  if (/\b(create|write|implement|code|function|component|typescript|javascript|python)\b/.test(text)) return "code";
  if (/\b(explain|what does|how does|why does|walk me through)\b/.test(text)) return "explain";
  if (/\b(file|folder|rename|delete|move|export)\b/.test(text)) return "file";
  return "general";
}
