import { execFileSync } from "node:child_process";

// End-to-end: run the winsec audit against the services category and check output.
const out = execFileSync(
  "node",
  ["dist/cli.js", "audit", "services"],
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
);
if (!out.includes("winsec: services")) {
  throw new Error(`unexpected output: ${out}`);
}

console.log("E2E OK: winsec audit ran");
