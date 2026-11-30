import { audit } from "./ops.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args[0] === "audit") {
    const category = args[1] ?? "services";
    const result = await audit(category);
    process.stdout.write(`winsec: ${category}: ${result.findings.length} findings\n`);
  } else {
    console.error("usage: winsec audit <firewall|tasks|services|autoruns>");
    process.exit(2);
  }
}

main().catch((err) => {
  console.error("winsec:", err);
  process.exit(1);
});
