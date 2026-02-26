import { validate, dereference } from "@readme/openapi-parser";
import YAML from "yaml";
import type { OpenAPISpec } from "@/types";

export interface ParseResult {
  spec: OpenAPISpec;
  version: string;
}

export async function parseSpec(raw: string): Promise<ParseResult> {
  // Try JSON first, then YAML
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    try {
      parsed = YAML.parse(raw);
    } catch {
      throw new Error("Invalid format: could not parse as JSON or YAML");
    }
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid spec: must be a JSON/YAML object");
  }

  // Detect version
  const obj = parsed as Record<string, unknown>;
  let version = "unknown";
  if (typeof obj.openapi === "string") {
    version = obj.openapi;
  } else if (typeof obj.swagger === "string") {
    version = obj.swagger;
  } else {
    throw new Error("Not an OpenAPI spec: missing 'openapi' or 'swagger' field");
  }

  // Validate and dereference
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await validate(structuredClone(parsed) as any);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dereferenced = (await dereference(structuredClone(parsed) as any)) as OpenAPISpec;
    return { spec: dereferenced, version };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new Error(`OpenAPI validation failed: ${msg}`);
  }
}
