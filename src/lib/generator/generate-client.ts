import type { AuthConfig, ServerConfig } from "@/types";

export function generateClient(config: ServerConfig, auth: AuthConfig): string {
  const lines: string[] = [];

  lines.push(`import axios from "axios";`);
  lines.push(`import { config } from "./config.js";`);
  lines.push(``);
  lines.push(`export const client = axios.create({`);
  lines.push(`  baseURL: config.baseUrl,`);
  lines.push(`  timeout: config.timeout,`);
  lines.push(`  headers: {`);

  // Auth headers
  for (const scheme of auth.schemes) {
    if (scheme.type === "apiKey" && scheme.in === "header") {
      lines.push(`    "${scheme.name}": config.${toCamelCase(scheme.envVarName)},`);
    } else if (scheme.type === "http" && scheme.scheme === "bearer") {
      lines.push(`    "Authorization": \`Bearer \${config.${toCamelCase(scheme.envVarName)}}\`,`);
    } else if (scheme.type === "http" && scheme.scheme === "basic") {
      lines.push(`    "Authorization": \`Basic \${config.${toCamelCase(scheme.envVarName)}}\`,`);
    } else if (scheme.type === "oauth2" || scheme.type === "openIdConnect") {
      lines.push(`    "Authorization": \`Bearer \${config.${toCamelCase(scheme.envVarName)}}\`,`);
    } else if (scheme.type === "apiKey" && scheme.in === "query") {
      // Handled via params interceptor below
    }
  }

  // Custom headers
  for (const [key, value] of Object.entries(config.customHeaders)) {
    if (key && value) {
      lines.push(`    "${key}": "${value}",`);
    }
  }

  lines.push(`    "Content-Type": "application/json",`);
  lines.push(`  },`);
  lines.push(`});`);

  // Add query-param API keys via interceptor
  const queryApiKeys = auth.schemes.filter((s) => s.type === "apiKey" && s.in === "query");
  if (queryApiKeys.length > 0) {
    lines.push(``);
    lines.push(`client.interceptors.request.use((reqConfig) => {`);
    lines.push(`  reqConfig.params = reqConfig.params || {};`);
    for (const scheme of queryApiKeys) {
      lines.push(`  reqConfig.params["${scheme.name}"] = config.${toCamelCase(scheme.envVarName)};`);
    }
    lines.push(`  return reqConfig;`);
    lines.push(`});`);
  }

  lines.push(``);

  return lines.join("\n");
}

function toCamelCase(envVar: string): string {
  return envVar
    .toLowerCase()
    .replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}
