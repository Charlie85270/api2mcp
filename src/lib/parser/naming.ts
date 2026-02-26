import type { ParsedEndpoint } from "@/types";

export function generateToolName(
  endpoint: ParsedEndpoint,
  serviceName: string
): string {
  const base = endpoint.operationId
    ? toSnakeCase(endpoint.operationId)
    : methodPathToName(endpoint.method, endpoint.path);

  return `${toSnakeCase(serviceName)}_${base}`;
}

export function deduplicateToolNames(names: string[]): string[] {
  const counts = new Map<string, number>();
  const result: string[] = [];

  for (const name of names) {
    const count = counts.get(name) || 0;
    counts.set(name, count + 1);
    result.push(count === 0 ? name : `${name}_${count + 1}`);
  }

  return result;
}

function toSnakeCase(s: string): string {
  return s
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .replace(/[^a-zA-Z0-9]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .toLowerCase();
}

function methodPathToName(method: string, path: string): string {
  const segments = path
    .split("/")
    .filter(Boolean)
    .map((seg) => {
      // Remove path params like {petId} → by_pet_id
      if (seg.startsWith("{") && seg.endsWith("}")) {
        return "by_" + toSnakeCase(seg.slice(1, -1));
      }
      return toSnakeCase(seg);
    });

  return `${method}_${segments.join("_")}`;
}

export function toSafeIdentifier(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9_]/g, "_")
    .replace(/^[0-9]/, "_$&")
    .replace(/_+/g, "_");
}

export function toPascalCase(s: string): string {
  return s
    .replace(/[^a-zA-Z0-9]/g, " ")
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");
}

export function toKebabCase(s: string): string {
  return toSnakeCase(s).replace(/_/g, "-");
}
