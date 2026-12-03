import {selectSkills} from "../../src/features/skills/selector";

describe("automatic skill selection",()=>{
  test("uses the full website design and quality pack for website generation",()=>{
    const selected=selectSkills("Build a professional clothing brand website with collections and contact page");
    const ids=selected.map(item=>item.id);
    for(const required of [
      "website-brief","ui-ux-design","design-system","frontend-engineering",
      "responsive-layout","accessibility","web-quality","performance","seo","verification"
    ])expect(ids).toContain(required);
  });
  test("does not load web design skills for an ordinary explanation",()=>{
    expect(selectSkills("Explain what a JavaScript closure is").map(item=>item.id)).toEqual([]);
  });
  test("adds the Supabase specialist to Postgres work",()=>{
    expect(selectSkills("Design a secure Supabase Postgres schema").map(item=>item.id)).toContain("supabase-postgres");
  });
  test("uses root-cause and verification skills for debugging",()=>{
    const ids=selectSkills("Debug this TypeError and failing test").map(item=>item.id);
    expect(ids).toContain("systematic-debugging");
    expect(ids).toContain("verification");
  });
  test("uses safe GitHub sync guidance for a push task",()=>{
    const ids=selectSkills("Push these changes to my GitHub repository").map(item=>item.id);
    expect(ids).toContain("github-safe-sync");
    expect(ids).toContain("security-hardening");
  });
  test("honors the user's global disable setting",()=>{
    expect(selectSkills("Build a website","website_build",false)).toEqual([]);
  });
});
