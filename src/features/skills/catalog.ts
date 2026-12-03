export type SkillCategory =
  | "planning" | "product" | "design" | "frontend" | "quality"
  | "security" | "testing" | "backend" | "cloud" | "integration";

export type SkillDefinition = {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  triggers: string[];
  appliesTo: string[];
  instructions: string[];
  sourceIds: string[];
};

export type SkillSource = {
  id: string;
  name: string;
  repository: string;
  url: string;
  license: string;
  use: "bundled-guidance" | "catalog-reference" | "reference-only" | "tool-reference";
  note: string;
};

export const SKILL_SOURCES: SkillSource[] = [
  {id:"voltagent",name:"Awesome Agent Skills",repository:"VoltAgent/awesome-agent-skills",url:"https://github.com/VoltAgent/awesome-agent-skills",license:"MIT",use:"catalog-reference",note:"Curated index of external skill projects; no standalone SKILL.md files are bundled from this index."},
  {id:"aas",name:"Agentic Awesome Skills",repository:"sickn33/agentic-awesome-skills",url:"https://github.com/sickn33/agentic-awesome-skills",license:"Mixed; imported skills retain their own licences",use:"catalog-reference",note:"Large, changing collection. The repository's MIT licence does not override licences on imported skill content; entries require per-skill review before bundling."},
  {id:"heilcheng",name:"Agent Skill Index",repository:"heilcheng/awesome-agent-skills",url:"https://github.com/heilcheng/awesome-agent-skills",license:"MIT",use:"catalog-reference",note:"Community directory and discovery index, not a bundled executable integration."},
  {id:"uiux",name:"UI/UX Pro Max",repository:"nextlevelbuilder/ui-ux-pro-max-skill",url:"https://github.com/nextlevelbuilder/ui-ux-pro-max-skill",license:"MIT",use:"bundled-guidance",note:"Codel AI contains an independently written compact playbook based on the design workflow; the upstream CLI and large reference datasets are not included."},
  {id:"impeccable",name:"Impeccable",repository:"pbakaus/impeccable",url:"https://github.com/pbakaus/impeccable",license:"Apache-2.0",use:"bundled-guidance",note:"Codel AI includes a concise design-review playbook; its launcher, binaries and project scripts are not executed or copied."},
  {id:"jakub",name:"Interface Craft Skills",repository:"jakubkrehel/skills",url:"https://github.com/jakubkrehel/skills",license:"MIT",use:"bundled-guidance",note:"Compact guidance for layout, accessibility, typography and UI consistency is independently summarized."},
  {id:"stitch",name:"Stitch Skills",repository:"google-labs-code/stitch-skills",url:"https://github.com/google-labs-code/stitch-skills",license:"Apache-2.0",use:"reference-only",note:"Stitch-specific skills expect a Stitch MCP server that is not connected in the mobile app. Their design-prompting ideas are referenced, not invoked as tools."},
  {id:"vercel",name:"Vercel Agent Skills",repository:"vercel-labs/agent-skills",url:"https://github.com/vercel-labs/agent-skills",license:"No repository licence detected",use:"reference-only",note:"Useful React, React Native and web guidance; linked for attribution and optional review, not copied into the bundled library."},
  {id:"webquality",name:"Web Quality Skills",repository:"addyosmani/web-quality-skills",url:"https://github.com/addyosmani/web-quality-skills",license:"MIT",use:"bundled-guidance",note:"Compact, evidence-led accessibility, web quality, performance and SEO playbooks are independently summarized."},
  {id:"addy",name:"Engineering Agent Skills",repository:"addyosmani/agent-skills",url:"https://github.com/addyosmani/agent-skills",license:"MIT",use:"bundled-guidance",note:"Compact frontend engineering, planning, security, code review and debugging playbooks are independently summarized."},
  {id:"superpowers",name:"Superpowers",repository:"obra/superpowers",url:"https://github.com/obra/superpowers",license:"MIT",use:"bundled-guidance",note:"Compact TDD, systematic debugging, planning and verification playbooks are independently summarized."},
  {id:"anthropic",name:"Anthropic Skills",repository:"anthropics/skills",url:"https://github.com/anthropics/skills",license:"No repository licence detected",use:"reference-only",note:"Official skill examples are linked for discovery; their files are not copied into Codel AI."},
  {id:"gemini",name:"Gemini Skills",repository:"google-gemini/gemini-skills",url:"https://github.com/google-gemini/gemini-skills",license:"Apache-2.0",use:"reference-only",note:"Provider-specific reference. Model names and API behavior must always be checked against live official API documentation."},
  {id:"supabase",name:"Supabase Agent Skills",repository:"supabase/agent-skills",url:"https://github.com/supabase/agent-skills",license:"MIT",use:"bundled-guidance",note:"Compact Postgres, schema, query, migration and row-level-security guidance is independently summarized."},
  {id:"cloudflare",name:"Cloudflare Skills",repository:"cloudflare/skills",url:"https://github.com/cloudflare/skills",license:"Apache-2.0",use:"bundled-guidance",note:"Compact Workers runtime and deployment guidance is independently summarized; actual deployment still requires configured credentials and tooling."},
  {id:"microsoft",name:"Microsoft Agent Skills",repository:"microsoft/skills",url:"https://github.com/microsoft/skills",license:"MIT",use:"reference-only",note:"Large, changing Azure and Microsoft SDK catalogue. Load a specific upstream skill only after checking its own metadata and task relevance."},
  {id:"trailofbits",name:"Trail of Bits Security Skills",repository:"trailofbits/skills",url:"https://github.com/trailofbits/skills",license:"CC-BY-SA-4.0",use:"reference-only",note:"Licence-specific security research material remains upstream. Codel AI may link to it but does not bundle its skill text."},
  {id:"openai",name:"OpenAI Skills Catalog",repository:"openai/skills",url:"https://github.com/openai/skills",license:"No repository licence detected",use:"reference-only",note:"Official catalogue link only; source content is not copied into this app."},
  {id:"npx",name:"npx-skill-install",repository:"OpenGHz/npx-skill-install",url:"https://github.com/OpenGHz/npx-skill-install",license:"MIT",use:"tool-reference",note:"A command-line hub installer for desktop coding agents, not a runtime mobile skill. Codel AI does not invoke npx or run its scripts."}
];

export const SKILLS: SkillDefinition[] = [
  {id:"project-planning",name:"Project Planning",category:"planning",description:"Turn substantial requests into a short, ordered, testable delivery plan.",triggers:["plan","build","create","implement","architecture","requirements"],appliesTo:["website_build","website_edit","code","github"],sourceIds:["addy","superpowers"],instructions:[
    "Identify the user's goal, audience, constraints, existing project conventions and missing facts before choosing an implementation.",
    "For multi-file work, create a small dependency-aware sequence with observable acceptance checks; do not over-plan a clear one-line edit.",
    "Prefer a complete vertical slice over disconnected layers, and keep decisions consistent across the files.",
    "Make sensible reversible assumptions when details are missing; ask only when a missing fact changes the solution materially."
  ]},
  {id:"website-brief",name:"Website Brief and Information Architecture",category:"product",description:"Translate a plain-language website request into pages, content hierarchy and working user journeys.",triggers:["website","web site","landing page","portfolio","store","saas","dashboard","blog","agency"],appliesTo:["website_build","website_edit"],sourceIds:["uiux","addy"],instructions:[
    "Infer the likely site type, target audience, primary conversion or user goal, and suitable page structure from the request.",
    "Define the page map, global navigation, page hierarchy, key calls to action, useful empty/error states and footer links before generating markup.",
    "Use realistic sample content only as clearly identifiable placeholder content; never invent the user's contact details, testimonials, prices or business claims.",
    "Keep the result within the actual runtime: static HTML/CSS/JavaScript unless an explicitly supported framework build adapter exists."
  ]},
  {id:"ui-ux-design",name:"UI/UX Design Intelligence",category:"design",description:"Choose a coherent visual direction, design language, interaction patterns and product-appropriate components.",triggers:["design","ui","ux","visual","style","brand","premium","modern","beautiful","redesign","interface"],appliesTo:["website_build","website_edit","code"],sourceIds:["uiux","impeccable","jakub"],instructions:[
    "Choose one clear visual direction that fits the brand, audience and task; avoid generic template styling or mixing unrelated visual systems.",
    "Define semantic color roles, a restrained type scale, spacing rhythm, surface treatments, icon style and interaction states, then reuse them consistently.",
    "Prioritize readable hierarchy, purposeful whitespace, strong alignment, clear controls, visible feedback and useful content density.",
    "Avoid emoji as interface icons, gratuitous gradients, decorative glass effects, excessive shadows, meaningless animation and invented brand marks.",
    "Match ambition to the surface: expressive for a marketing hero, restrained and predictable for dense tools, forms and dashboards."
  ]},
  {id:"design-system",name:"Design System and Visual Consistency",category:"design",description:"Define reusable tokens and components before styling individual pages.",triggers:["design system","tokens","component library","theme","colors","typography","brand system"],appliesTo:["website_build","website_edit","code"],sourceIds:["uiux","impeccable","jakub"],instructions:[
    "Inspect existing tokens and components first; extend the existing system rather than replacing it without reason.",
    "Create semantic tokens for color, spacing, typography, radius, borders, elevation and focus states.",
    "Use a small set of reusable components for navigation, buttons, cards, forms, page sections and feedback states.",
    "Keep light/dark variants and responsive behavior consistent; do not introduce one-off values when an existing token fits."
  ]},
  {id:"frontend-engineering",name:"Frontend Engineering",category:"frontend",description:"Build maintainable, production-oriented interfaces with clean component boundaries and working interactions.",triggers:["frontend","react","component","html","css","javascript","typescript","web app","interface","page"],appliesTo:["website_build","website_edit","code"],sourceIds:["addy","vercel","uiux"],instructions:[
    "Follow the project's existing framework, versions, conventions, scripts and component patterns; do not migrate stacks just for preference.",
    "Separate data, state, presentation and reusable behavior where that improves clarity; keep components focused and composable.",
    "Make every visible control perform its stated action. Use semantic links for navigation, buttons for actions and validation for forms.",
    "Handle loading, empty, success, error, disabled and keyboard-focus states where relevant.",
    "Do not claim a framework project runs unless its build or preview adapter actually compiled and rendered it."
  ]},
  {id:"responsive-layout",name:"Responsive Layout and Mobile UX",category:"frontend",description:"Make layouts adapt to phone, tablet and desktop constraints, including translated text and RTL.",triggers:["responsive","mobile","tablet","desktop","breakpoint","small screen","rtl","resize"],appliesTo:["website_build","website_edit","code"],sourceIds:["jakub","uiux","vercel"],instructions:[
    "Design mobile-first, then expand layout at content-driven breakpoints; avoid fixed-width page containers.",
    "Prevent unintended horizontal overflow, clipped content, overlapping controls and text truncation that hides meaning.",
    "Use flexible grids, logical spacing properties and resilient wrapping; preserve a clear reading order as columns collapse.",
    "Check touch target spacing, keyboard behavior, zoom and long translated labels; support RTL when the product needs it.",
    "Verify at narrow phone widths and a wider viewport when an actual renderer is available; otherwise label the check as static review."
  ]},
  {id:"accessibility",name:"Accessibility and Inclusive Interaction",category:"quality",description:"Apply semantic HTML, keyboard and screen-reader support, contrast, focus and reduced-motion practices.",triggers:["accessibility","a11y","wcag","screen reader","keyboard","contrast","inclusive","aria"],appliesTo:["website_build","website_edit","code","code_review"],sourceIds:["webquality","addy","jakub","uiux"],instructions:[
    "Use native semantic elements first; add ARIA only when native semantics do not express the actual role or state.",
    "Ensure controls have accessible names, visible focus, keyboard operation, sensible focus order and clear validation messages.",
    "Provide meaningful image alternatives, sufficient text and non-text contrast, and labels for inputs and icon-only controls.",
    "Respect reduced-motion preferences and do not communicate status by color alone.",
    "Treat automated checks as partial evidence, not proof of WCAG conformance; do not claim compliance without relevant runtime and manual checks."
  ]},
  {id:"web-quality",name:"Web Quality Review",category:"quality",description:"Review semantics, browser behavior, security basics and user-facing reliability.",triggers:["quality","audit","review","best practices","lighthouse","broken links","website check"],appliesTo:["website_build","website_edit","code_review"],sourceIds:["webquality"],instructions:[
    "Inspect document language, title and description, metadata, valid landmarks, heading structure, link names, form labels and image alternatives.",
    "Check navigation targets, assets, external links, console/network evidence and failure states when tools are available.",
    "Separate source-only hypotheses from confirmed browser findings; never invent Lighthouse scores or runtime results.",
    "Fix findings by user impact and confidence, then rerun the same checks and report what remains unverified."
  ]},
  {id:"performance",name:"Performance and Core Web Vitals",category:"quality",description:"Improve loading, runtime responsiveness and layout stability using evidence rather than guesses.",triggers:["performance","speed","slow","core web vitals","lcp","inp","cls","optimize","page speed"],appliesTo:["website_build","website_edit","code","code_review"],sourceIds:["webquality","addy","uiux"],instructions:[
    "Set practical budgets for the actual target devices and networks; preserve an existing project performance budget.",
    "Optimize images, fonts, scripts, styles and rendering cost; reserve image and media dimensions to avoid layout shifts.",
    "Prefer lazy loading for below-the-fold media and avoid unnecessary third-party code, heavy animation and repeated layout work.",
    "Measure before and after with the same browser or Lighthouse workflow when available; source inspection alone supports hypotheses, not metric claims."
  ]},
  {id:"seo",name:"Technical and On-Page SEO",category:"quality",description:"Build crawlable page structure, useful metadata and accessible semantic content.",triggers:["seo","search engine","google ranking","sitemap","metadata","structured data","indexing"],appliesTo:["website_build","website_edit"],sourceIds:["webquality","uiux"],instructions:[
    "Use a unique descriptive title and meta description per page, correct canonical URLs when known, meaningful headings and descriptive internal links.",
    "Create crawlable navigation and useful page content; include robots.txt and sitemap only when the project's hosting and domain are known.",
    "Add structured data only when the visible page content genuinely supports its claims; never invent ratings, reviews, address or organization facts.",
    "Do not promise rankings or indexation. Verify rendered metadata, redirects and crawl controls when a deployed URL exists."
  ]},
  {id:"visual-critique",name:"Visual Critique and UI Polish",category:"design",description:"Improve hierarchy, spacing, surface treatment and the rendered result without arbitrary restyling.",triggers:["polish","critique","visual audit","make it look better","design review","bland","cluttered"],appliesTo:["website_build","website_edit","code_review"],sourceIds:["impeccable","jakub","uiux"],instructions:[
    "Inspect the existing rendered UI or screenshot when one is available before changing visual code.",
    "Prioritize problems in hierarchy, alignment, density, contrast, consistency and control clarity; explain the user impact of each change.",
    "Preserve deliberate existing product conventions; do not label a consistent preference as a defect.",
    "After editing, inspect the rendered result at the actual target sizes when a preview tool is available; otherwise clearly state that visual verification was not possible."
  ]},
  {id:"code-review",name:"Multi-Axis Code Review",category:"quality",description:"Review correctness, maintainability, security, architecture and performance before claiming a change is ready.",triggers:["code review","review code","audit code","inspect diff","quality review","refactor"],appliesTo:["code","website_edit","debug","code_review","github"],sourceIds:["addy","webquality"],instructions:[
    "Evaluate correctness and edge cases first, then readability, architecture, security and performance.",
    "Prioritize reproducible defects and regressions over subjective style preferences.",
    "Check whether tests cover the behavior that changed, including failure and boundary cases.",
    "Report findings with severity, affected file or behavior, evidence and a practical fix; distinguish confirmed issues from concerns."
  ]},
  {id:"systematic-debugging",name:"Systematic Debugging",category:"testing",description:"Reproduce failures, preserve evidence, locate root cause, then fix and retest.",triggers:["debug","bug","error","exception","crash","failing","not working","stack trace","broken"],appliesTo:["debug","code","website_edit"],sourceIds:["superpowers","addy"],instructions:[
    "Stop adding unrelated features when a failure appears; preserve the complete error, environment and reproduction steps.",
    "Reproduce the failure and trace the data/state across the relevant boundaries before changing code.",
    "Form and test a root-cause hypothesis; make the smallest fix that addresses the cause rather than hiding the symptom.",
    "Add a regression test where practical and rerun the failing check plus nearby dependent checks."
  ]},
  {id:"test-driven-development",name:"Test-Driven Development",category:"testing",description:"Turn expected behavior into tests, verify the test detects the defect, then implement and refactor.",triggers:["implement","feature","bugfix","regression","test","refactor"],appliesTo:["code","website_edit","debug"],sourceIds:["superpowers"],instructions:[
    "For behavioral changes, define an observable acceptance example and add a focused regression or unit test before implementation when the test environment supports it.",
    "Confirm the test fails for the intended reason, then implement the smallest change that makes it pass.",
    "Rerun the focused test and the relevant suite after refactoring.",
    "When tests cannot be run in the current environment, write the test but mark execution as unverified; do not claim a red-green cycle occurred."
  ]},
  {id:"verification",name:"Evidence-Based Verification",category:"testing",description:"Require fresh verification evidence before reporting completion.",triggers:["finish","complete","done","ship","release","build","test","verify"],appliesTo:["website_build","website_edit","code","debug","code_review","github"],sourceIds:["superpowers"],instructions:[
    "For each claim, identify the command or observable action that would prove it, run it, and inspect the actual exit status and output.",
    "Run relevant type checks, lint, tests, build and runtime preview checks only when those tools exist in the project environment.",
    "Report exactly what passed, failed, was skipped or could not run; never imply tests, builds or device launches happened without evidence.",
    "Keep unverified visual, production, device and external-account behavior explicitly separate from source-level checks."
  ]},
  {id:"security-hardening",name:"Security and Trust Boundaries",category:"security",description:"Treat model output, imported content, files and external responses as untrusted data.",triggers:["security","auth","credential","api key","upload","file","permission","privacy","token","webhook"],appliesTo:["website_build","website_edit","code","debug","code_review","github"],sourceIds:["addy","webquality"],instructions:[
    "Map sensitive assets and trust boundaries before implementing authentication, file import, external APIs or destructive actions.",
    "Validate all external input and model-generated structured output against strict schemas; enforce project-root path allowlists and file-size limits.",
    "Keep secrets out of source, prompts, logs, exports and client-visible errors; store device credentials in platform secure storage.",
    "Require explicit user confirmation for destructive local changes and remote repository writes; never execute arbitrary model-provided shell commands."
  ]},
  {id:"github-safe-sync",name:"Safe GitHub Synchronization",category:"integration",description:"Review remote repository changes and use non-destructive commit workflows.",triggers:["github","repository","repo","branch","commit","push","pull request"],appliesTo:["github","code_review"],sourceIds:["addy","superpowers"],instructions:[
    "Confirm the exact repository, branch and requested scope; use the minimum permission required.",
    "Read the current remote head and compare it before writing; never force-push, delete branches or delete repositories automatically.",
    "Show the changed file list and summary before any remote commit, then require explicit user confirmation.",
    "Use normal non-force commits and handle stale-branch conflicts by refreshing rather than overwriting newer work."
  ]},
  {id:"supabase-postgres",name:"Supabase and PostgreSQL Engineering",category:"backend",description:"Apply careful schema, query, index, migration and row-level-security practices to Postgres tasks.",triggers:["supabase","postgres","postgresql","sql","rls","row level security","database migration","schema","query plan"],appliesTo:["code","debug","code_review"],sourceIds:["supabase"],instructions:[
    "Inspect the existing schema, migration style, Postgres version and data ownership model before proposing changes.",
    "Use explicit types and constraints, safe additive migrations, transaction boundaries and appropriate indexes based on query patterns.",
    "Treat row-level security as an authorization boundary; test both allowed and denied access for representative users and tenants.",
    "Use EXPLAIN or available database diagnostics before claiming a query is optimized; never invent measurements."
  ]},
  {id:"cloudflare-workers",name:"Cloudflare Workers Engineering",category:"cloud",description:"Use the project's installed Workers and Wrangler versions and verify runtime-specific behavior.",triggers:["cloudflare","workers","wrangler","durable objects","r2","kv namespace","d1"],appliesTo:["code","debug","website_build"],sourceIds:["cloudflare"],instructions:[
    "Inspect installed Wrangler, compatibility date, runtime types, bindings and existing scripts before writing Workers code.",
    "Check current official Cloudflare documentation for API signatures, configuration and platform limits; do not trust stale model memory.",
    "Keep secrets in bindings, validate requests, use platform-supported APIs and write tests against the configured runtime.",
    "Enable appropriate structured logs and traces when preparing a Worker for production, but do not claim deployment without account authorization and a successful deploy."
  ]},
  {id:"azure-sdk",name:"Microsoft and Azure SDK Reference",category:"integration",description:"Route Azure and Microsoft SDK work to the matching upstream skill after identifying the exact service and language.",triggers:["azure","microsoft foundry","azure sdk","cosmos db","azure functions","microsoft graph"],appliesTo:["code","debug","code_review"],sourceIds:["microsoft"],instructions:[
    "Identify the precise Azure product, SDK language and installed package version before writing integration code.",
    "Prefer current official Microsoft documentation and the repository's installed types over remembered examples.",
    "Use least-privilege identity and secret storage, and test authentication, transient failure and resource cleanup.",
    "The Microsoft catalogue is linked in the app; do not claim an upstream skill was loaded unless its content was actually retrieved."
  ]},
  {id:"provider-api-accuracy",name:"Provider API Accuracy",category:"integration",description:"Keep provider adapters grounded in current documentation, explicit model IDs and real capability support.",triggers:["openai api","anthropic api","claude api","gemini api","openrouter","model id","tool calling","multimodal"],appliesTo:["code","debug"],sourceIds:["gemini","anthropic","openai","vercel"],instructions:[
    "Verify endpoint paths, authentication, request schemas, streaming event formats and usage fields against current official provider documentation.",
    "Never copy model IDs from a third-party skill or assume a model supports image input, tools, streaming or structured output.",
    "Keep provider-specific adapters separate behind a normalized internal interface, and test each adapter with isolated fixtures.",
    "Never silently swap the user's selected provider or model; report unsupported capability and request a deliberate choice."
  ]}
]
