import type { ParsedEndpoint } from "@/types";
import { buildToolInputSchema } from "./generate-schemas";
import { toSafeIdentifier, toPascalCase } from "../parser/naming";

export function generateToolFile(
  endpoint: ParsedEndpoint,
  toolName: string
): string {
  const functionName = `register${toPascalCase(toolName)}`;
  const inputSchema = buildToolInputSchema(endpoint.parameters, endpoint.requestBody);
  const description = endpoint.summary || endpoint.description || `${endpoint.method.toUpperCase()} ${endpoint.path}`;

  // Build URL construction
  const pathParams = endpoint.parameters.filter((p) => p.in === "path");
  const queryParams = endpoint.parameters.filter((p) => p.in === "query");

  let urlCode: string;
  if (pathParams.length > 0) {
    const template = endpoint.path.replace(/\{([^}]+)\}/g, (_, name) => `\${args.${name}}`);
    urlCode = `\`\${config.baseUrl}${template}\``;
  } else {
    urlCode = `\`\${config.baseUrl}${endpoint.path}\``;
  }

  // Build request options
  const hasBody = !!endpoint.requestBody;
  const bodySchema = endpoint.requestBody?.schema;
  const bodyProps = bodySchema?.properties ? Object.keys(bodySchema.properties) : [];
  const paramNames = new Set(endpoint.parameters.map((p) => p.name));
  const hasConflict = bodyProps.some((p) => paramNames.has(p));
  const tooManyProps = bodyProps.length > 15;
  const bodyIsWrapped = hasBody && (bodyProps.length === 0 || hasConflict || tooManyProps);

  let bodyArg = "";
  if (hasBody) {
    if (bodyIsWrapped) {
      bodyArg = "args.body";
    } else {
      // Extract body fields from args
      const fields = bodyProps.map((k) => toSafeIdentifier(k));
      bodyArg = `{ ${fields.map((f) => `${f}: args.${f}`).join(", ")} }`;
    }
  }

  const lines: string[] = [];
  lines.push(`import { z } from "zod";`);
  lines.push(`import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";`);
  lines.push(`import { client } from "../client.js";`);
  lines.push(`import { config } from "../config.js";`);
  lines.push(``);
  lines.push(`const inputSchema = ${inputSchema};`);
  lines.push(``);
  lines.push(`export function ${functionName}(server: McpServer) {`);
  lines.push(`  server.tool(`);
  lines.push(`    "${toolName}",`);
  lines.push(`    "${escapeString(description)}",`);
  lines.push(`    inputSchema.shape,`);
  lines.push(`    async (args) => {`);
  lines.push(`      const url = ${urlCode};`);

  // Query params
  if (queryParams.length > 0) {
    lines.push(`      const params: Record<string, string> = {};`);
    for (const qp of queryParams) {
      lines.push(`      if (args.${qp.name} !== undefined) params["${qp.name}"] = String(args.${qp.name});`);
    }
  }

  // Make request
  const method = endpoint.method;
  const axiosArgs: string[] = ["url"];
  if (hasBody && (method === "post" || method === "put" || method === "patch")) {
    axiosArgs.push(bodyArg);
  }
  if (queryParams.length > 0) {
    axiosArgs.push("{ params }");
  }

  if (hasBody && (method === "post" || method === "put" || method === "patch")) {
    if (queryParams.length > 0) {
      lines.push(`      const response = await client.${method}(url, ${bodyArg}, { params });`);
    } else {
      lines.push(`      const response = await client.${method}(url, ${bodyArg});`);
    }
  } else if (queryParams.length > 0) {
    lines.push(`      const response = await client.${method}(url, { params });`);
  } else {
    lines.push(`      const response = await client.${method}(url);`);
  }

  lines.push(`      return {`);
  lines.push(`        content: [{`);
  lines.push(`          type: "text" as const,`);
  lines.push(`          text: JSON.stringify(response.data, null, 2),`);
  lines.push(`        }],`);
  lines.push(`      };`);
  lines.push(`    }`);
  lines.push(`  );`);
  lines.push(`}`);
  lines.push(``);

  return lines.join("\n");
}

function escapeString(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ").slice(0, 200);
}
