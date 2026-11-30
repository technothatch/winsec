import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { audit } from "./ops.js";

export function registerAuditTools(server: McpServer): void {
  server.tool(
    "security_audit",
    "Run a Windows security audit category (firewall, tasks, services, autoruns) and return normalized findings.",
    { category: z.enum(["firewall", "tasks", "services", "autoruns"]) },
    async ({ category }) => {
      const result = await audit(category);
      return { content: [{ type: "text", text: `winsec: ${category}: ${result.findings.length} findings` }] };
    },
  );
}
