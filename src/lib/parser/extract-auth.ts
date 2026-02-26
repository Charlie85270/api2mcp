import type { OpenAPISpec, ParsedSecurityScheme } from "@/types";

export function extractAuth(spec: OpenAPISpec): ParsedSecurityScheme[] {
  const schemes: ParsedSecurityScheme[] = [];

  // OpenAPI 3.x
  if ("components" in spec && spec.components) {
    const secSchemes = (spec.components as Record<string, unknown>).securitySchemes as
      | Record<string, Record<string, unknown>>
      | undefined;
    if (secSchemes) {
      for (const [name, scheme] of Object.entries(secSchemes)) {
        const parsed = parseSecurityScheme(name, scheme);
        if (parsed) schemes.push(parsed);
      }
    }
  }

  // Swagger 2.0
  if ("securityDefinitions" in spec) {
    const defs = (spec as unknown as Record<string, unknown>).securityDefinitions as
      | Record<string, Record<string, unknown>>
      | undefined;
    if (defs) {
      for (const [name, scheme] of Object.entries(defs)) {
        const parsed = parseSecurityScheme(name, scheme);
        if (parsed) schemes.push(parsed);
      }
    }
  }

  return schemes;
}

function parseSecurityScheme(
  name: string,
  scheme: Record<string, unknown>
): ParsedSecurityScheme | null {
  const type = scheme.type as string;

  switch (type) {
    case "apiKey":
      return {
        type: "apiKey",
        name,
        in: scheme.in as "header" | "query" | "cookie",
        description: scheme.description as string | undefined,
        envVarName: toEnvVarName(name),
      };

    case "http":
      return {
        type: "http",
        name,
        scheme: (scheme.scheme as string)?.toLowerCase(),
        bearerFormat: scheme.bearerFormat as string | undefined,
        description: scheme.description as string | undefined,
        envVarName: toEnvVarName(name),
      };

    case "oauth2":
      return {
        type: "oauth2",
        name,
        description: scheme.description as string | undefined,
        envVarName: toEnvVarName(name) + "_TOKEN",
      };

    case "openIdConnect":
      return {
        type: "openIdConnect",
        name,
        description: scheme.description as string | undefined,
        envVarName: toEnvVarName(name) + "_TOKEN",
      };

    default:
      return null;
  }
}

function toEnvVarName(name: string): string {
  return name
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .replace(/[^a-zA-Z0-9]/g, "_")
    .toUpperCase();
}
