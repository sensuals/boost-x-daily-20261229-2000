// Boost X Daily entry program.
//
// The entry itself is the four quote posts listed in POSTS.json. This
// program only hands that list to the grader: it reads POSTS.json from
// the repository directory and writes the same bytes into the output
// directory, then exits quietly. Nothing it writes is scored, so it
// stays small, offline and deterministic across both grader runs.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repoDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(repoDir, "POSTS.json"), "utf8");

// Validate the list before handing it over: one to four post addresses,
// each an x.com or twitter.com status link with a numeric id, no repeats.
// A malformed list fails loudly here instead of at grading time.
const parsed: unknown = JSON.parse(raw);
const posts =
  parsed !== null && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts: unknown }).posts
    : null;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list between one and four posts");
}
const seen = new Set<string>();
for (const post of posts) {
  if (
    typeof post !== "string" ||
    !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(post)
  ) {
    throw new Error(`not a post address: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`duplicate post address: ${post}`);
  }
  seen.add(post);
}

// Write the list back in one canonical shape so both grader runs emit
// byte-identical output regardless of the source file's spacing.
mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, "POSTS.json"),
  JSON.stringify({ posts }) + "\n",
);
