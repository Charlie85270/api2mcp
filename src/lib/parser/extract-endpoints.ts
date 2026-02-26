import type { OpenAPISpec, ParsedEndpoint, ParsedParameter, ParsedRequestBody, ParsedResponse, HttpMethod, JsonSchema } from "@/types";

const HTTP_METHODS: HttpMethod[] = ["get", "post", "put", "patch", "delete", "head", "options"];

export function extractEndpoints(spec: OpenAPISpec): ParsedEndpoint[] {
  const endpoints: ParsedEndpoint[] = [];
  const paths = "paths" in spec ? spec.paths : undefined;
  if (!paths) return endpoints;

  for (const [path, pathItem] of Object.entries(paths)) {
    if (!pathItem || typeof pathItem !== "object") continue;
    const item = pathItem as Record<string, unknown>;

    // Path-level parameters
    const pathParams = Array.isArray(item.parameters) ? item.parameters : [];

    for (const method of HTTP_METHODS) {
      const operation = item[method];
      if (!operation || typeof operation !== "object") continue;
      const op = operation as Record<string, unknown>;

      // Merge path-level and operation-level parameters
      const opParams = Array.isArray(op.parameters) ? op.parameters : [];
      const mergedParams = mergeParameters(pathParams, opParams);

      const endpoint: ParsedEndpoint = {
        operationId: op.operationId as string | undefined,
        method,
        path,
        summary: op.summary as string | undefined,
        description: op.description as string | undefined,
        tags: Array.isArray(op.tags) ? (op.tags as string[]) : [],
        parameters: mergedParams.map(toParameter).filter(Boolean) as ParsedParameter[],
        requestBody: extractRequestBody(op),
        responses: extractResponses(op),
        security: op.security as ParsedEndpoint["security"],
        deprecated: op.deprecated === true,
      };

      endpoints.push(endpoint);
    }
  }

  return endpoints;
}

function mergeParameters(pathLevel: unknown[], opLevel: unknown[]): unknown[] {
  // Operation-level params override path-level params with same name+in
  const byKey = new Map<string, unknown>();
  for (const p of pathLevel) {
    if (p && typeof p === "object") {
      const param = p as Record<string, unknown>;
      byKey.set(`${param.name}:${param.in}`, p);
    }
  }
  for (const p of opLevel) {
    if (p && typeof p === "object") {
      const param = p as Record<string, unknown>;
      byKey.set(`${param.name}:${param.in}`, p);
    }
  }
  return Array.from(byKey.values());
}

function toParameter(raw: unknown): ParsedParameter | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;

  // Skip $ref (should be dereferenced, but just in case)
  if (p.$ref) return null;

  return {
    name: (p.name as string) || "",
    in: (p.in as ParsedParameter["in"]) || "query",
    required: p.required === true || p.in === "path",
    description: p.description as string | undefined,
    schema: (p.schema as JsonSchema) || { type: "string" },
  };
}

function extractRequestBody(op: Record<string, unknown>): ParsedRequestBody | undefined {
  // OpenAPI 3.x
  if (op.requestBody && typeof op.requestBody === "object") {
    const body = op.requestBody as Record<string, unknown>;
    const content = body.content as Record<string, Record<string, unknown>> | undefined;
    if (content) {
      // Prefer application/json
      const jsonContent = content["application/json"] || content[Object.keys(content)[0]];
      if (jsonContent?.schema) {
        return {
          required: body.required === true,
          description: body.description as string | undefined,
          contentType: content["application/json"] ? "application/json" : Object.keys(content)[0],
          schema: jsonContent.schema as JsonSchema,
        };
      }
    }
    return undefined;
  }

  // Swagger 2.0 — body parameter
  if (Array.isArray(op.parameters)) {
    const bodyParam = (op.parameters as Record<string, unknown>[]).find((p) => p.in === "body");
    if (bodyParam?.schema) {
      return {
        required: bodyParam.required === true,
        description: bodyParam.description as string | undefined,
        contentType: "application/json",
        schema: bodyParam.schema as JsonSchema,
      };
    }
  }

  return undefined;
}

function extractResponses(op: Record<string, unknown>): Record<string, ParsedResponse> {
  const responses: Record<string, ParsedResponse> = {};
  const raw = op.responses as Record<string, Record<string, unknown>> | undefined;
  if (!raw) return responses;

  for (const [status, resp] of Object.entries(raw)) {
    if (!resp || typeof resp !== "object") continue;
    let schema: JsonSchema | undefined;
    // OpenAPI 3.x
    const content = resp.content as Record<string, Record<string, unknown>> | undefined;
    if (content) {
      const jsonContent = content["application/json"] || content[Object.keys(content)[0]];
      schema = jsonContent?.schema as JsonSchema | undefined;
    }
    // Swagger 2.0
    if (!schema && resp.schema) {
      schema = resp.schema as JsonSchema;
    }
    responses[status] = {
      description: resp.description as string | undefined,
      schema,
    };
  }
  return responses;
}
