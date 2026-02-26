import type { ServerConfig, TransportType } from "@/types";
import { toPascalCase, toKebabCase } from "../parser/naming";

export function generateIndex(
  toolNames: string[],
  config: ServerConfig
): string {
  const lines: string[] = [];

  lines.push(`import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";`);

  if (config.transport === "stdio" || config.transport === "both") {
    lines.push(`import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";`);
  }
  if (config.transport === "http" || config.transport === "both") {
    lines.push(`import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";`);
    lines.push(`import express from "express";`);
  }

  lines.push(``);

  // Import tool registrations
  for (const name of toolNames) {
    const fnName = `register${toPascalCase(name)}`;
    const fileName = toKebabCase(name);
    lines.push(`import { ${fnName} } from "./tools/${fileName}.js";`);
  }

  lines.push(``);
  lines.push(`const server = new McpServer({`);
  lines.push(`  name: "${config.name}",`);
  lines.push(`  version: "1.0.0",`);
  lines.push(`});`);
  lines.push(``);

  // Register tools
  for (const name of toolNames) {
    const fnName = `register${toPascalCase(name)}`;
    lines.push(`${fnName}(server);`);
  }

  lines.push(``);

  if (config.transport === "stdio") {
    lines.push(`async function main() {`);
    lines.push(`  const transport = new StdioServerTransport();`);
    lines.push(`  await server.connect(transport);`);
    lines.push(`  console.error("${config.name} MCP server running on stdio");`);
    lines.push(`}`);
    lines.push(``);
    lines.push(`main().catch(console.error);`);
  } else if (config.transport === "http") {
    lines.push(`const app = express();`);
    lines.push(`const PORT = parseInt(process.env.PORT || "3001");`);
    lines.push(``);
    lines.push(`let transport: SSEServerTransport | null = null;`);
    lines.push(``);
    lines.push(`app.get("/sse", async (req, res) => {`);
    lines.push(`  transport = new SSEServerTransport("/messages", res);`);
    lines.push(`  await server.connect(transport);`);
    lines.push(`});`);
    lines.push(``);
    lines.push(`app.post("/messages", async (req, res) => {`);
    lines.push(`  if (transport) {`);
    lines.push(`    await transport.handlePostMessage(req, res);`);
    lines.push(`  } else {`);
    lines.push(`    res.status(400).json({ error: "Not connected" });`);
    lines.push(`  }`);
    lines.push(`});`);
    lines.push(``);
    lines.push(`app.listen(PORT, () => {`);
    lines.push(`  console.log(\`${config.name} MCP server listening on http://localhost:\${PORT}\`);`);
    lines.push(`});`);
  } else {
    // Both
    lines.push(`const args = process.argv.slice(2);`);
    lines.push(``);
    lines.push(`if (args.includes("--http")) {`);
    lines.push(`  const express = (await import("express")).default;`);
    lines.push(`  const { SSEServerTransport } = await import("@modelcontextprotocol/sdk/server/sse.js");`);
    lines.push(`  const app = express();`);
    lines.push(`  const PORT = parseInt(process.env.PORT || "3001");`);
    lines.push(`  let transport: SSEServerTransport | null = null;`);
    lines.push(``);
    lines.push(`  app.get("/sse", async (req, res) => {`);
    lines.push(`    transport = new SSEServerTransport("/messages", res);`);
    lines.push(`    await server.connect(transport);`);
    lines.push(`  });`);
    lines.push(``);
    lines.push(`  app.post("/messages", async (req, res) => {`);
    lines.push(`    if (transport) {`);
    lines.push(`      await transport.handlePostMessage(req, res);`);
    lines.push(`    } else {`);
    lines.push(`      res.status(400).json({ error: "Not connected" });`);
    lines.push(`    }`);
    lines.push(`  });`);
    lines.push(``);
    lines.push(`  app.listen(PORT, () => {`);
    lines.push(`    console.log(\`${config.name} MCP server listening on http://localhost:\${PORT}\`);`);
    lines.push(`  });`);
    lines.push(`} else {`);
    lines.push(`  const transport = new StdioServerTransport();`);
    lines.push(`  await server.connect(transport);`);
    lines.push(`  console.error("${config.name} MCP server running on stdio");`);
    lines.push(`}`);
  }

  lines.push(``);

  return lines.join("\n");
}
