import {classifyTask,TaskType} from "@/features/ai/taskClassifier";
import {SKILLS,SkillDefinition} from "./catalog";

const WEBSITE_BUILD = [
  "project-planning","website-brief","ui-ux-design","design-system",
  "frontend-engineering","responsive-layout","accessibility","web-quality",
  "performance","seo","visual-critique","verification",
];
const WEBSITE_EDIT = [
  "ui-ux-design","design-system","frontend-engineering","responsive-layout",
  "accessibility","web-quality","visual-critique","security-hardening","verification",
];
const DEBUG = ["systematic-debugging","test-driven-development","code-review","verification"];
const REVIEW = ["code-review","security-hardening","accessibility","performance","verification"];
const CODE = ["project-planning","frontend-engineering","security-hardening","test-driven-development","code-review","verification"];
const GITHUB = ["github-safe-sync","security-hardening","code-review","verification"];

const byId = new Map(SKILLS.map((skill)=>[skill.id,skill]));

function add(set:Set<string>,ids:string[]) {
  for(const id of ids) if(byId.has(id)) set.add(id);
}

function matchingDomainSkills(prompt:string,task:TaskType,set:Set<string>) {
  const text=prompt.toLowerCase();
  if(/\b(supabase|postgres|postgresql|row level security|\brls\b)\b/.test(text))set.add("supabase-postgres");
  if(/\b(cloudflare|workers|wrangler|durable objects|\bd1\b|\br2\b)\b/.test(text))set.add("cloudflare-workers");
  if(/\b(azure|microsoft foundry|cosmos db|azure sdk|microsoft graph)\b/.test(text))set.add("azure-sdk");
  if(/\b(openai api|anthropic api|claude api|gemini api|openrouter|model id|tool calling|multimodal)\b/.test(text))set.add("provider-api-accuracy");
  if(task==="website_build" && /\b(shop|store|e-?commerce|product page|checkout)\b/.test(text))set.add("seo");
}

export function selectSkills(
  prompt:string,
  task:TaskType=classifyTask(prompt),
  enabled=true,
):SkillDefinition[] {
  if(!enabled)return [];
  const selected=new Set<string>();
  switch(task){
    case "website_build": add(selected,WEBSITE_BUILD); break;
    case "website_edit": add(selected,WEBSITE_EDIT); break;
    case "debug": add(selected,DEBUG); break;
    case "code_review": add(selected,REVIEW); break;
    case "github": add(selected,GITHUB); break;
    case "code": add(selected,CODE); break;
    case "file": add(selected,["security-hardening","verification"]); break;
    case "explain": break;
    default: break;
  }
  matchingDomainSkills(prompt,task,selected);

  const words=prompt.toLowerCase();
  if(/\b(accessibility|wcag|screen reader|keyboard navigation|contrast|aria)\b/.test(words))selected.add("accessibility");
  if(/\b(performance|slow|speed|core web vitals|lcp|inp|cls)\b/.test(words))selected.add("performance");
  if(/\b(seo|search engine|sitemap|structured data|indexing)\b/.test(words))selected.add("seo");
  if(/\b(redesign|visual|polish|ui|ux|typography|layout|color|colour|brand)\b/.test(words))selected.add("ui-ux-design");
  if(/\b(debug|error|exception|crash|not working|stack trace|failing test)\b/.test(words))selected.add("systematic-debugging");
  if(/\b(review|audit|security|vulnerability|hardening)\b/.test(words))selected.add("code-review");
  if(/\b(website|web page|landing page|portfolio|storefront|dashboard)\b/.test(words)) {
    selected.add("responsive-layout");
    selected.add("accessibility");
  }

  const priority = task==="website_build" ? WEBSITE_BUILD :
    task==="website_edit" ? WEBSITE_EDIT :
    task==="debug" ? DEBUG :
    task==="code_review" ? REVIEW :
    task==="github" ? GITHUB :
    task==="code" ? CODE : [];
  const order=[...priority,...selected];
  const unique=[...new Set(order)];
  return unique.map(id=>byId.get(id)).filter((item):item is SkillDefinition=>!!item);
}

export function listSkillIds(skills:SkillDefinition[]):string[] {
  return skills.map((skill)=>skill.id);
}
