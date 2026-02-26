import type { OpenAPIV2, OpenAPIV3, OpenAPIV3_1 } from "openapi-types";

export type OpenAPISpec = OpenAPIV2.Document | OpenAPIV3.Document | OpenAPIV3_1.Document;

export type HttpMethod = "get" | "post" | "put" | "patch" | "delete" | "head" | "options";

export interface ParsedEndpoint {
  operationId?: string;
  method: HttpMethod;
  path: string;
  summary?: string;
  description?: string;
  tags: string[];
  parameters: ParsedParameter[];
  requestBody?: ParsedRequestBody;
  responses: Record<string, ParsedResponse>;
  security?: SecurityRequirement[];
  deprecated?: boolean;
}

export interface ParsedParameter {
  name: string;
  in: "path" | "query" | "header" | "cookie";
  required: boolean;
  description?: string;
  schema: JsonSchema;
}

export interface ParsedRequestBody {
  required: boolean;
  description?: string;
  contentType: string;
  schema: JsonSchema;
}

export interface ParsedResponse {
  description?: string;
  schema?: JsonSchema;
}

export type SecuritySchemeType = "apiKey" | "http" | "oauth2" | "openIdConnect";

export interface ParsedSecurityScheme {
  type: SecuritySchemeType;
  name: string;
  in?: "header" | "query" | "cookie";
  scheme?: string; // bearer, basic, etc.
  bearerFormat?: string;
  description?: string;
  envVarName: string;
}

export interface SecurityRequirement {
  [schemeName: string]: string[];
}

// Simplified JSON Schema type for our needs
export interface JsonSchema {
  type?: string | string[];
  format?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  enum?: unknown[];
  description?: string;
  default?: unknown;
  oneOf?: JsonSchema[];
  anyOf?: JsonSchema[];
  allOf?: JsonSchema[];
  $ref?: string;
  additionalProperties?: boolean | JsonSchema;
  nullable?: boolean;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  title?: string;
}

export type TransportType = "stdio" | "http" | "both";

export interface ServerConfig {
  name: string;
  description: string;
  transport: TransportType;
  baseUrl: string;
  timeout: number;
  customHeaders: Record<string, string>;
}

export interface AuthConfig {
  schemes: ParsedSecurityScheme[];
  selectedScheme?: string;
}

export interface GeneratedFile {
  path: string;
  content: string;
}

export type Step = 1 | 2 | 3 | 4;

export interface AppState {
  // Step tracking
  currentStep: Step;
  setStep: (step: Step) => void;

  // Step 1: Spec input
  rawSpec: string | null;
  specVersion: string | null;
  specError: string | null;
  spec: OpenAPISpec | null;
  setRawSpec: (raw: string) => void;
  setSpec: (spec: OpenAPISpec, version: string) => void;
  setSpecError: (error: string | null) => void;

  // Step 2: Endpoint selection
  endpoints: ParsedEndpoint[];
  selectedEndpoints: Set<string>;
  setEndpoints: (endpoints: ParsedEndpoint[]) => void;
  toggleEndpoint: (key: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  selectByTag: (tag: string) => void;
  deselectByTag: (tag: string) => void;

  // Step 3: Configuration
  serverConfig: ServerConfig;
  authConfig: AuthConfig;
  updateServerConfig: (partial: Partial<ServerConfig>) => void;
  setAuthConfig: (config: AuthConfig) => void;

  // Step 4: Generated output
  generatedFiles: GeneratedFile[];
  setGeneratedFiles: (files: GeneratedFile[]) => void;
  selectedFile: string | null;
  setSelectedFile: (path: string | null) => void;

  // Reset
  reset: () => void;
}

export function endpointKey(ep: ParsedEndpoint): string {
  return `${ep.method.toUpperCase()} ${ep.path}`;
}
