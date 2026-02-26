"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateProject } from "@/lib/generator/generate-project";
import { createZip } from "@/lib/zip/create-zip";
import { endpointKey } from "@/types";
import type { ServerConfig, AuthConfig } from "@/types";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(() => import("@monaco-editor/react").then((m) => m.default), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading editor...</div>,
});

function getLanguage(path: string): string {
  if (path.endsWith(".ts") || path.endsWith(".tsx")) return "typescript";
  if (path.endsWith(".json")) return "json";
  if (path.endsWith(".md")) return "markdown";
  if (path.endsWith(".gitignore") || path.endsWith(".env.example")) return "plaintext";
  return "plaintext";
}

// Desktop sidebar file tree
function FileTree({
  files,
  selected,
  onSelect,
}: {
  files: { path: string }[];
  selected: string | null;
  onSelect: (path: string) => void;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      {files.map((f) => (
        <button
          key={f.path}
          onClick={() => onSelect(f.path)}
          className={`rounded px-3 py-1.5 text-left text-sm font-mono truncate transition-colors ${
            selected === f.path
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          {f.path}
        </button>
      ))}
    </div>
  );
}

// Mobile file picker (dropdown)
function FileSelect({
  files,
  selected,
  onSelect,
}: {
  files: { path: string }[];
  selected: string | null;
  onSelect: (path: string) => void;
}) {
  return (
    <Select value={selected ?? undefined} onValueChange={onSelect}>
      <SelectTrigger className="font-mono text-xs">
        <SelectValue placeholder="Select a file..." />
      </SelectTrigger>
      <SelectContent>
        {files.map((f) => (
          <SelectItem key={f.path} value={f.path} className="font-mono text-xs">
            {f.path}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ── Instruction blocks ──

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="text-xs bg-muted px-1 py-0.5 rounded break-all">{children}</code>
  );
}

function CodeBlock({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="group relative">
      <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs sm:text-sm font-mono whitespace-pre-wrap break-all sm:break-normal sm:whitespace-pre">{children}</pre>
      <button
        onClick={copy}
        className="absolute right-2 top-2 rounded bg-background/80 px-2 py-0.5 text-xs opacity-0 transition-opacity group-hover:opacity-100"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function SetupInstructions({ config, auth }: { config: ServerConfig; auth: AuthConfig }) {
  const n = config.name || "mcp-server";
  const isStdio = config.transport === "stdio" || config.transport === "both";
  const isHttp = config.transport === "http" || config.transport === "both";
  const httpFlag = config.transport === "both" ? " --http" : "";

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Quick Start */}
      <Card>
        <CardHeader className="pb-3 px-4 sm:px-6">
          <CardTitle className="text-base">Quick Start</CardTitle>
          <CardDescription>Build and run the generated MCP server.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 px-4 sm:px-6">
          <CodeBlock>{`npm install\ncp .env.example .env\n# Fill in your API keys in .env\nnpm run build\nnpm start`}</CodeBlock>
        </CardContent>
      </Card>

      {/* Client configs */}
      <Card>
        <CardHeader className="pb-3 px-4 sm:px-6">
          <CardTitle className="text-base">Install in Your AI Client</CardTitle>
          <CardDescription>Copy the config snippet for your client, then restart it.</CardDescription>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          {/* Mobile: use a Select dropdown instead of tabs */}
          <ClientInstructionsMobile n={n} isStdio={isStdio} isHttp={isHttp} httpFlag={httpFlag} auth={auth} />
          {/* Desktop: use tabs */}
          <ClientInstructionsDesktop n={n} isStdio={isStdio} isHttp={isHttp} httpFlag={httpFlag} auth={auth} />
        </CardContent>
      </Card>

      {/* Deployment */}
      {isHttp && (
        <Card>
          <CardHeader className="pb-3 px-4 sm:px-6">
            <CardTitle className="text-base">Deploy as HTTP Server</CardTitle>
            <CardDescription>Required for ChatGPT/OpenAI and remote access.</CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <Tabs defaultValue="railway">
              <TabsList>
                <TabsTrigger value="railway" className="text-xs">Railway / Render</TabsTrigger>
                <TabsTrigger value="docker" className="text-xs">Docker</TabsTrigger>
              </TabsList>
              <TabsContent value="railway" className="mt-4 space-y-3">
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                  <li>Push your project to a Git repository</li>
                  <li>Connect the repo on <strong>Railway</strong>, <strong>Render</strong>, or <strong>Fly.io</strong></li>
                  <li>Set your environment variables from <InlineCode>.env.example</InlineCode></li>
                  <li>Set the start command:</li>
                </ol>
                <CodeBlock>{`npm run build && node dist/index.js${httpFlag}`}</CodeBlock>
                <p className="text-sm text-muted-foreground">
                  The server listens on <InlineCode>PORT</InlineCode> (default 3001). Your SSE endpoint will be at <InlineCode>https://your-host.com/sse</InlineCode>.
                </p>
              </TabsContent>
              <TabsContent value="docker" className="mt-4 space-y-3">
                <p className="text-sm text-muted-foreground">Add this <InlineCode>Dockerfile</InlineCode> to your project:</p>
                <CodeBlock>{`FROM node:20-slim\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nEXPOSE 3001\nCMD ["node", "dist/index.js"${httpFlag ? `, "${httpFlag.trim()}"` : ""}]`}</CodeBlock>
                <CodeBlock>{`docker build -t ${n} .\ndocker run -p 3001:3001 --env-file .env ${n}`}</CodeBlock>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ── Client instructions: separate mobile (select) and desktop (tabs) ──

interface ClientInstructionsProps {
  n: string;
  isStdio: boolean;
  isHttp: boolean;
  httpFlag: string;
  auth: AuthConfig;
}

const CLIENT_OPTIONS = [
  { value: "claude-desktop", label: "Claude Desktop", stdio: true },
  { value: "claude-code", label: "Claude Code", stdio: true },
  { value: "cursor", label: "Cursor", stdio: true },
  { value: "vscode", label: "VS Code / Copilot", stdio: true },
  { value: "windsurf", label: "Windsurf", stdio: true },
  { value: "chatgpt", label: "ChatGPT / OpenAI", stdio: false },
  { value: "codex", label: "Codex CLI", stdio: true },
  { value: "gemini", label: "Gemini CLI", stdio: true },
] as const;

function ClientContent({ client, n, isStdio, isHttp, httpFlag, auth }: ClientInstructionsProps & { client: string }) {
  switch (client) {
    case "claude-desktop":
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Edit <InlineCode>~/Library/Application Support/Claude/claude_desktop_config.json</InlineCode> (macOS)
            or <InlineCode>%APPDATA%\Claude\claude_desktop_config.json</InlineCode> (Windows):
          </p>
          <CodeBlock>{JSON.stringify({
            mcpServers: {
              [n]: {
                command: "node",
                args: [`/absolute/path/to/${n}/dist/index.js`],
                ...(auth.schemes.length > 0 ? {
                  env: Object.fromEntries(auth.schemes.map((s) => [s.envVarName, "your_key_here"]))
                } : {}),
              },
            },
          }, null, 2)}</CodeBlock>
          <p className="text-sm text-muted-foreground">Restart Claude Desktop after saving.</p>
        </div>
      );
    case "claude-code":
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Option 1 — CLI command:</p>
          <CodeBlock>{`claude mcp add ${n} node /absolute/path/to/${n}/dist/index.js`}</CodeBlock>
          <p className="text-sm text-muted-foreground">Option 2 — Add to <InlineCode>.claude/settings.json</InlineCode>:</p>
          <CodeBlock>{JSON.stringify({
            mcpServers: {
              [n]: {
                command: "node",
                args: [`/absolute/path/to/${n}/dist/index.js`],
              },
            },
          }, null, 2)}</CodeBlock>
        </div>
      );
    case "cursor":
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Add to <InlineCode>.cursor/mcp.json</InlineCode> in your project root:
          </p>
          <CodeBlock>{JSON.stringify({
            mcpServers: {
              [n]: {
                command: "node",
                args: [`/absolute/path/to/${n}/dist/index.js`],
              },
            },
          }, null, 2)}</CodeBlock>
        </div>
      );
    case "vscode":
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Add to <InlineCode>.vscode/mcp.json</InlineCode> in your project:
          </p>
          <CodeBlock>{JSON.stringify({
            servers: {
              [n]: {
                command: "node",
                args: [`/absolute/path/to/${n}/dist/index.js`],
              },
            },
          }, null, 2)}</CodeBlock>
          <p className="text-sm text-muted-foreground">Requires VS Code 1.99+ with MCP support enabled in settings.</p>
        </div>
      );
    case "windsurf":
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Add to <InlineCode>~/.codeium/windsurf/mcp_config.json</InlineCode>:
          </p>
          <CodeBlock>{JSON.stringify({
            mcpServers: {
              [n]: {
                command: "node",
                args: [`/absolute/path/to/${n}/dist/index.js`],
              },
            },
          }, null, 2)}</CodeBlock>
        </div>
      );
    case "chatgpt":
      return isHttp ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            OpenAI requires a remote HTTP endpoint. Deploy your server first (see Deployment below), then:
          </p>
          <div className="space-y-2">
            <p className="text-sm font-medium">ChatGPT UI:</p>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
              <li>Go to ChatGPT → Settings → MCP Servers</li>
              <li>Click <strong>Add Server</strong></li>
              <li>Enter your server URL: <InlineCode>https://your-host.com/sse</InlineCode></li>
              <li>Name it <strong>{n}</strong></li>
            </ol>
          </div>
          <p className="text-sm font-medium">OpenAI API (Responses API):</p>
          <CodeBlock>{`response = client.responses.create(\n    model="gpt-4.1",\n    tools=[{\n        "type": "mcp",\n        "server_label": "${n}",\n        "server_url": "https://your-host.com/sse",\n        "require_approval": "never",\n    }],\n    input="Use the ${n} tools to..."\n)`}</CodeBlock>
        </div>
      ) : (
        <div className="rounded-md border border-yellow-500/30 bg-yellow-500/10 p-3">
          <p className="text-sm">
            OpenAI requires an <strong>HTTP transport</strong>. Go back to Configure and set transport to <strong>HTTP</strong> or <strong>Both</strong> to enable ChatGPT/OpenAI support.
          </p>
        </div>
      );
    case "codex":
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Add to <InlineCode>~/.codex/config.yaml</InlineCode>:
          </p>
          <CodeBlock>{`mcp_servers:\n  - name: ${n}\n    command: node\n    args:\n      - /absolute/path/to/${n}/dist/index.js`}</CodeBlock>
        </div>
      );
    case "gemini":
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Add to <InlineCode>~/.gemini/settings.json</InlineCode>:
          </p>
          <CodeBlock>{JSON.stringify({
            mcpServers: {
              [n]: {
                command: "node",
                args: [`/absolute/path/to/${n}/dist/index.js`],
              },
            },
          }, null, 2)}</CodeBlock>
        </div>
      );
    default:
      return null;
  }
}

function ClientInstructionsMobile(props: ClientInstructionsProps) {
  const available = CLIENT_OPTIONS.filter((c) => !c.stdio || props.isStdio);
  const [selected, setSelected] = useState<string>(available[0]?.value ?? "chatgpt");

  return (
    <div className="flex flex-col gap-4 md:hidden">
      <Select value={selected} onValueChange={setSelected}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {available.map((c) => (
            <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ClientContent client={selected} {...props} />
    </div>
  );
}

function ClientInstructionsDesktop(props: ClientInstructionsProps) {
  const available = CLIENT_OPTIONS.filter((c) => !c.stdio || props.isStdio);
  return (
    <div className="hidden md:block">
      <Tabs defaultValue={available[0]?.value ?? "chatgpt"}>
        <TabsList className="flex-wrap h-auto gap-1">
          {available.map((c) => (
            <TabsTrigger key={c.value} value={c.value} className="text-xs">
              {c.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {available.map((c) => (
          <TabsContent key={c.value} value={c.value} className="mt-4">
            <ClientContent client={c.value} {...props} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

// ── Main Panel ──

export function PreviewPanel() {
  const { endpoints, selectedEndpoints, serverConfig, authConfig, setStep, generatedFiles, setGeneratedFiles, selectedFile, setSelectedFile } = useAppStore();
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("code");

  const selected = useMemo(
    () => endpoints.filter((ep) => selectedEndpoints.has(endpointKey(ep))),
    [endpoints, selectedEndpoints]
  );

  useEffect(() => {
    const files = generateProject(selected, serverConfig, authConfig);
    setGeneratedFiles(files);
    if (files.length > 0 && !selectedFile) {
      setSelectedFile(files.find((f) => f.path === "src/index.ts")?.path ?? files[0].path);
    }
  }, [selected, serverConfig, authConfig, setGeneratedFiles, setSelectedFile, selectedFile]);

  const currentFile = generatedFiles.find((f) => f.path === selectedFile);

  const handleDownload = useCallback(async () => {
    setDownloading(true);
    try {
      await createZip(generatedFiles, serverConfig.name || "mcp-server");
    } finally {
      setDownloading(false);
    }
  }, [generatedFiles, serverConfig.name]);

  const handleCopy = useCallback(() => {
    if (currentFile) {
      navigator.clipboard.writeText(currentFile.content);
    }
  }, [currentFile]);

  return (
    <div className="flex flex-col gap-4">
      {/* Header — stacks on mobile */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <h2 className="text-base sm:text-lg font-semibold">Preview & Download</h2>
          <div className="flex gap-1.5">
            <Badge variant="secondary" className="text-xs">{generatedFiles.length} files</Badge>
            <Badge variant="secondary" className="text-xs">{selected.length} tools</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy} disabled={!currentFile || activeTab !== "code"}>
            Copy File
          </Button>
          <Button size="sm" onClick={handleDownload} disabled={downloading || generatedFiles.length === 0}>
            {downloading ? "Creating ZIP..." : "Download ZIP"}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="code">Generated Code</TabsTrigger>
          <TabsTrigger value="setup">Setup Instructions</TabsTrigger>
        </TabsList>

        <TabsContent value="code" className="mt-4">
          {/* Mobile: dropdown file picker + full-width editor */}
          <div className="flex flex-col gap-3 md:hidden">
            <FileSelect
              files={generatedFiles}
              selected={selectedFile}
              onSelect={setSelectedFile}
            />
            <div className="rounded-lg border overflow-hidden" style={{ height: "max(50vh, 320px)" }}>
              {currentFile ? (
                <MonacoEditor
                  height="100%"
                  language={getLanguage(currentFile.path)}
                  value={currentFile.content}
                  theme="vs-dark"
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    fontSize: 12,
                    lineNumbers: "on",
                    scrollBeyondLastLine: false,
                    wordWrap: "on",
                    padding: { top: 8 },
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                  Select a file to preview
                </div>
              )}
            </div>
          </div>

          {/* Desktop: sidebar + editor */}
          <div className="hidden md:flex gap-4 rounded-lg border" style={{ height: "calc(100vh - 360px)", minHeight: "450px" }}>
            <ScrollArea className="w-56 lg:w-64 shrink-0 border-r p-2">
              <FileTree
                files={generatedFiles}
                selected={selectedFile}
                onSelect={setSelectedFile}
              />
            </ScrollArea>
            <div className="flex-1 overflow-hidden">
              {currentFile ? (
                <MonacoEditor
                  height="100%"
                  language={getLanguage(currentFile.path)}
                  value={currentFile.content}
                  theme="vs-dark"
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    fontSize: 13,
                    lineNumbers: "on",
                    scrollBeyondLastLine: false,
                    wordWrap: "on",
                    padding: { top: 12 },
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  Select a file to preview
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="setup" className="mt-4">
          <SetupInstructions config={serverConfig} auth={authConfig} />
        </TabsContent>
      </Tabs>

      <Separator />
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(3)}>
          Back
        </Button>
        <Button onClick={handleDownload} disabled={downloading || generatedFiles.length === 0}>
          {downloading ? "Creating ZIP..." : "Download ZIP"}
        </Button>
      </div>
    </div>
  );
}
