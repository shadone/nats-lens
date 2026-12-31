// shadcn.css compiled with Tailwind, as the Vite plugin does: the dark variant
// follows the app's theme switch, the token scales carry line heights and
// --radius, and the stock class names docs/design.md lists generate nothing.
import { readFileSync } from "node:fs";
import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";

// Through a function: vite rewrites a literal new URL(..., import.meta.url) into a served URL.
const read = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8");

async function build(candidates: string[]): Promise<string> {
  // shadcn.css imports only tailwindcss/theme.css, from web/node_modules.
  const compiler = await compile(read("./shadcn.css"), {
    loadStylesheet: async (id) => ({ path: id, base: "", content: read(`../../node_modules/${id}`) }),
  });
  return compiler.build(candidates);
}

/** The CSS a build with the class adds to an empty build, or "" when it generates nothing. */
async function rules(candidate: string): Promise<string> {
  const [empty, css] = await Promise.all([build([]), build([candidate])]);
  return css === empty ? "" : css;
}

describe("shadcn.css", () => {
  it("applies dark: under the app's dark theme and under a dark system without a light choice", async () => {
    const css = await rules("dark:bg-card");
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toMatch(/@media \(prefers-color-scheme: dark\)[\s\S]*:root:not\(\[data-theme="light"\]\)/);
  });

  it("pairs each token text size with a line height", async () => {
    for (const size of ["xs", "sm", "base", "lg", "xl"]) expect(await rules(`text-${size}`)).toContain("line-height");
  });

  it("takes rounded-lg from --radius", async () => {
    expect(await rules("rounded-lg")).toContain("var(--radius)");
  });

  it("generates nothing for stock names the tokens have no step for", async () => {
    for (const name of ["text-2xl", "text-white", "bg-black/50", "rounded-xl", "shadow-xl", "xl:flex", "animate-in"]) expect(await rules(name), name).toBe("");
  });
});
