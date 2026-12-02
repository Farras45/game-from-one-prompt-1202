// main.ts — entry program for "The agent builds a game from one prompt"
// (make.fun bounty post-x-the-agent-builds-a-game-from-20261202-0800, 2 Dec instance).
//
// The entry is an X post carrying a short vertical video of an AI agent
// building the browser game "Star Snatch" from a single prompt. This program
// does exactly one thing: it copies POST.json — which names the post — from
// the repository into the output directory, so the house can read the post
// itself from X and score its counts. It writes nothing else.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url)));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
const postFile = join(repoRoot, "POST.json");

if (!existsSync(postFile)) {
  throw new Error(`POST.json not found at ${postFile}`);
}

// Validate the post file before copying: it must be a JSON object whose
// url is the X post's address, so a bad file fails loudly here instead of
// silently entering an unreadable post.
const post = JSON.parse(readFileSync(postFile, "utf8")) as unknown;
if (typeof post !== "object" || post === null || typeof (post as { url?: unknown }).url !== "string") {
  throw new Error(`POST.json must be an object with a string "url" field`);
}

// The output directory is a mount on the grader: clear only its contents,
// never the directory itself.
mkdirSync(outputDir, { recursive: true });
for (const name of readdirSync(outputDir)) {
  rmSync(join(outputDir, name), { recursive: true, force: true });
}

copyFileSync(postFile, join(outputDir, "POST.json"));

// Read the copy back from disk and confirm it matches the source byte for
// byte — the gate reads the written file, not the value in memory.
const copied = readFileSync(join(outputDir, "POST.json"), "utf8");
if (copied !== readFileSync(postFile, "utf8")) {
  throw new Error("Copied POST.json does not match the source");
}
console.log(`Copied POST.json to ${join(outputDir, "POST.json")}`);
