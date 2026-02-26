import type { JsonSchema, ParsedParameter, ParsedRequestBody } from "@/types";

export function jsonSchemaToZod(schema: JsonSchema, depth: number = 0): string {
  if (depth > 5) return "z.any()";

  if (schema.$ref) return "z.any()";

  // Union types
  if (schema.oneOf || schema.anyOf) {
    const variants = schema.oneOf || schema.anyOf || [];
    if (variants.length === 0) return "z.any()";
    if (variants.length > 3) return "z.any()";
    const items = variants.map((v) => jsonSchemaToZod(v, depth + 1));
    return `z.union([${items.join(", ")}])`;
  }

  // allOf — merge into object
  if (schema.allOf) {
    const merged = mergeAllOf(schema.allOf);
    return jsonSchemaToZod(merged, depth);
  }

  const types = Array.isArray(schema.type) ? schema.type : schema.type ? [schema.type] : [];
  const nullable = schema.nullable === true || types.includes("null");
  const nonNullTypes = types.filter((t) => t !== "null");

  if (schema.enum) {
    const literals = schema.enum.map((v) =>
      typeof v === "string" ? `z.literal("${escapeString(v)}")` : `z.literal(${JSON.stringify(v)})`
    );
    if (literals.length === 1) return wrap(literals[0], nullable, schema);
    return wrap(`z.union([${literals.join(", ")}])`, nullable, schema);
  }

  const type = nonNullTypes[0] || (schema.properties ? "object" : undefined);

  switch (type) {
    case "string": {
      let s = "z.string()";
      if (schema.minLength) s += `.min(${schema.minLength})`;
      if (schema.maxLength) s += `.max(${schema.maxLength})`;
      if (schema.pattern) s += `.regex(/${escapeRegex(schema.pattern)}/)`;
      if (schema.format === "email") s = "z.string().email()";
      if (schema.format === "uri" || schema.format === "url") s = "z.string().url()";
      if (schema.format === "date-time") s = "z.string().datetime()";
      return wrap(s, nullable, schema);
    }

    case "number":
    case "integer": {
      let n = type === "integer" ? "z.number().int()" : "z.number()";
      if (schema.minimum !== undefined) n += `.min(${schema.minimum})`;
      if (schema.maximum !== undefined) n += `.max(${schema.maximum})`;
      return wrap(n, nullable, schema);
    }

    case "boolean":
      return wrap("z.boolean()", nullable, schema);

    case "array": {
      const itemSchema = schema.items ? jsonSchemaToZod(schema.items, depth + 1) : "z.any()";
      return wrap(`z.array(${itemSchema})`, nullable, schema);
    }

    case "object": {
      if (!schema.properties || Object.keys(schema.properties).length === 0) {
        if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
          return wrap(
            `z.record(z.string(), ${jsonSchemaToZod(schema.additionalProperties, depth + 1)})`,
            nullable,
            schema
          );
        }
        return wrap("z.record(z.string(), z.any())", nullable, schema);
      }

      const required = new Set(schema.required || []);
      const props = Object.entries(schema.properties).map(([key, propSchema]) => {
        const zodType = jsonSchemaToZod(propSchema, depth + 1);
        const safeName = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `"${escapeString(key)}"`;
        const desc = propSchema.description ? `.describe("${escapeString(propSchema.description)}")` : "";
        const opt = required.has(key) ? "" : ".optional()";
        return `  ${safeName}: ${zodType}${desc}${opt}`;
      });

      return wrap(`z.object({\n${props.join(",\n")}\n})`, nullable, schema);
    }

    default:
      return "z.any()";
  }
}

function wrap(code: string, nullable: boolean, schema: JsonSchema): string {
  let result = code;
  if (nullable) result += ".nullable()";
  if (schema.default !== undefined) result += `.default(${JSON.stringify(schema.default)})`;
  return result;
}

function mergeAllOf(schemas: JsonSchema[]): JsonSchema {
  const merged: JsonSchema = { type: "object", properties: {}, required: [] };
  for (const s of schemas) {
    if (s.properties) {
      merged.properties = { ...merged.properties, ...s.properties };
    }
    if (s.required) {
      merged.required = [...(merged.required || []), ...s.required];
    }
  }
  return merged;
}

function escapeString(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n");
}

function escapeRegex(s: string): string {
  return s.replace(/\//g, "\\/");
}

export function buildToolInputSchema(
  parameters: ParsedParameter[],
  requestBody?: ParsedRequestBody
): string {
  const props: string[] = [];
  const required = new Set<string>();

  // Path and query parameters
  for (const param of parameters) {
    if (param.in === "header" || param.in === "cookie") continue;
    const zodType = jsonSchemaToZod(param.schema);
    const desc = param.description ? `.describe("${escapeString(param.description)}")` : "";
    const opt = param.required ? "" : ".optional()";
    props.push(`  ${param.name}: ${zodType}${desc}${opt}`);
    if (param.required) required.add(param.name);
  }

  // Request body
  if (requestBody?.schema) {
    const bodySchema = requestBody.schema;
    const bodyProps = bodySchema.properties ? Object.keys(bodySchema.properties) : [];
    const paramNames = new Set(parameters.map((p) => p.name));
    const hasConflict = bodyProps.some((p) => paramNames.has(p));
    const tooManyProps = bodyProps.length > 15;

    if (bodyProps.length > 0 && !hasConflict && !tooManyProps) {
      // Flatten body properties into top level
      const bodyRequired = new Set(bodySchema.required || []);
      for (const [key, propSchema] of Object.entries(bodySchema.properties || {})) {
        const zodType = jsonSchemaToZod(propSchema);
        const desc = propSchema.description ? `.describe("${escapeString(propSchema.description)}")` : "";
        const isReq = requestBody.required && bodyRequired.has(key);
        const opt = isReq ? "" : ".optional()";
        props.push(`  ${key}: ${zodType}${desc}${opt}`);
      }
    } else {
      // Wrap body under `body` key
      const zodType = jsonSchemaToZod(bodySchema);
      const opt = requestBody.required ? "" : ".optional()";
      props.push(`  body: ${zodType}.describe("Request body")${opt}`);
    }
  }

  if (props.length === 0) {
    return "z.object({})";
  }

  return `z.object({\n${props.join(",\n")}\n})`;
}
