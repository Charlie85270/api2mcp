import type { AuthConfig, ServerConfig } from "@/types";

export function generateConfig(config: ServerConfig, auth: AuthConfig): string {
  const lines: string[] = [];

  lines.push(`import "dotenv/config";`);
  lines.push(``);
  lines.push(`export const config = {`);
  lines.push(`  baseUrl: process.env.BASE_URL || "${config.baseUrl}",`);
  lines.push(`  timeout: parseInt(process.env.TIMEOUT || "${config.timeout}"),`);

  for (const scheme of auth.schemes) {
    const camelName = toCamelCase(scheme.envVarName);
    lines.push(`  ${camelName}: process.env.${scheme.envVarName} || "",`);
  }

  lines.push(`} as const;`);
  lines.push(``);

  return lines.join("\n");
}

export function generateEnvExample(config: ServerConfig, auth: AuthConfig): string {
  const lines: string[] = [];

  lines.push(`# ${config.name} MCP Server Configuration`);
  lines.push(``);
  lines.push(`# Base URL for the API`);
  lines.push(`BASE_URL=${config.baseUrl}`);
  lines.push(``);
  lines.push(`# Request timeout in milliseconds`);
  lines.push(`TIMEOUT=${config.timeout}`);
  lines.push(``);

  for (const scheme of auth.schemes) {
    if (scheme.description) {
      lines.push(`# ${scheme.description}`);
    } else {
      lines.push(`# ${scheme.type} authentication: ${scheme.name}`);
    }
    lines.push(`${scheme.envVarName}=your_key_here`);
    lines.push(``);
  }

  return lines.join("\n");
}

function toCamelCase(envVar: string): string {
  return envVar
    .toLowerCase()
    .replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}
