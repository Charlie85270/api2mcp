import type { ParsedEndpoint, ServerConfig, AuthConfig, GeneratedFile } from "@/types";
import { generateToolName, deduplicateToolNames, toKebabCase } from "../parser/naming";
import { generateToolFile } from "./generate-tool";
import { generateIndex } from "./generate-index";
import { generateClient } from "./generate-client";
import { generateConfig, generateEnvExample } from "./generate-config";
import { generatePackageJson } from "./generate-package-json";
import { generateTsconfig } from "./generate-tsconfig";
import { generateReadme } from "./generate-readme";

export function generateProject(
  endpoints: ParsedEndpoint[],
  serverConfig: ServerConfig,
  authConfig: AuthConfig
): GeneratedFile[] {
  const files: GeneratedFile[] = [];
  const serviceName = serverConfig.name || "api";

  // Generate tool names
  const rawNames = endpoints.map((ep) => generateToolName(ep, serviceName));
  const toolNames = deduplicateToolNames(rawNames);

  // Generate tool files
  for (let i = 0; i < endpoints.length; i++) {
    const ep = endpoints[i];
    const name = toolNames[i];
    const fileName = toKebabCase(name);
    files.push({
      path: `src/tools/${fileName}.ts`,
      content: generateToolFile(ep, name),
    });
  }

  // Generate index.ts
  files.push({
    path: "src/index.ts",
    content: generateIndex(toolNames, serverConfig),
  });

  // Generate client.ts
  files.push({
    path: "src/client.ts",
    content: generateClient(serverConfig, authConfig),
  });

  // Generate config.ts
  files.push({
    path: "src/config.ts",
    content: generateConfig(serverConfig, authConfig),
  });

  // Generate package.json
  files.push({
    path: "package.json",
    content: generatePackageJson(serverConfig),
  });

  // Generate tsconfig.json
  files.push({
    path: "tsconfig.json",
    content: generateTsconfig(),
  });

  // Generate .env.example
  files.push({
    path: ".env.example",
    content: generateEnvExample(serverConfig, authConfig),
  });

  // Generate .gitignore
  files.push({
    path: ".gitignore",
    content: `node_modules/\ndist/\n.env\n`,
  });

  // Generate README.md
  files.push({
    path: "README.md",
    content: generateReadme(serverConfig, authConfig, toolNames),
  });

  // Sort: config files first, then src
  files.sort((a, b) => {
    if (a.path.startsWith("src/") && !b.path.startsWith("src/")) return 1;
    if (!a.path.startsWith("src/") && b.path.startsWith("src/")) return -1;
    return a.path.localeCompare(b.path);
  });

  return files;
}
