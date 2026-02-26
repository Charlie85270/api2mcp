"use client";

import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAppStore } from "@/lib/store/app-store";
import { parseSpec } from "@/lib/parser/parse-spec";
import { extractEndpoints } from "@/lib/parser/extract-endpoints";
import { extractAuth } from "@/lib/parser/extract-auth";

export function SpecInput() {
  const { setSpec, setEndpoints, setStep, setSpecError, specError, updateServerConfig, setAuthConfig } = useAppStore();
  const [pasteValue, setPasteValue] = useState("");
  const [urlValue, setUrlValue] = useState("");
  const [loading, setLoading] = useState(false);

  const processSpec = useCallback(
    async (raw: string) => {
      setLoading(true);
      setSpecError(null);
      try {
        const { spec, version } = await parseSpec(raw);
        setSpec(spec, version);

        const endpoints = extractEndpoints(spec);
        setEndpoints(endpoints);

        const auth = extractAuth(spec);
        setAuthConfig({ schemes: auth, selectedScheme: auth[0]?.name });

        // Auto-detect server name from spec title
        const title =
          "info" in spec && spec.info?.title
            ? spec.info.title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "")
            : "my-api";
        const description =
          "info" in spec && spec.info?.description
            ? spec.info.description
            : "";

        // Auto-detect base URL
        let baseUrl = "";
        if ("servers" in spec && Array.isArray(spec.servers) && spec.servers.length > 0) {
          baseUrl = spec.servers[0].url;
        } else if ("host" in spec) {
          const s = spec as unknown as Record<string, unknown>;
          const scheme = Array.isArray(s.schemes) && s.schemes.length > 0 ? s.schemes[0] : "https";
          baseUrl = `${scheme}://${s.host}${s.basePath || ""}`;
        }

        updateServerConfig({ name: title, description, baseUrl });
        setStep(2);
      } catch (e) {
        setSpecError(e instanceof Error ? e.message : "Failed to parse spec");
      } finally {
        setLoading(false);
      }
    },
    [setSpec, setEndpoints, setStep, setSpecError, updateServerConfig, setAuthConfig]
  );

  const handleFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      processSpec(text);
    },
    [processSpec]
  );

  const handlePaste = useCallback(() => {
    if (!pasteValue.trim()) return;
    processSpec(pasteValue);
  }, [pasteValue, processSpec]);

  const handleUrl = useCallback(async () => {
    if (!urlValue.trim()) return;
    setLoading(true);
    setSpecError(null);
    try {
      const res = await fetch(`/api/fetch-spec?url=${encodeURIComponent(urlValue)}`);
      if (!res.ok) throw new Error(`Failed to fetch spec: ${res.statusText}`);
      const text = await res.text();
      processSpec(text);
    } catch (e) {
      setSpecError(e instanceof Error ? e.message : "Failed to fetch spec");
      setLoading(false);
    }
  }, [urlValue, processSpec, setSpecError]);

  return (
    <Card className="mx-auto max-w-3xl">
      <CardHeader>
        <CardTitle>Import OpenAPI Specification</CardTitle>
        <CardDescription>
          Upload, paste, or fetch an OpenAPI 2.0/3.0/3.1 spec in JSON or YAML format.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="upload">
          <TabsList className="mb-4">
            <TabsTrigger value="upload">Upload File</TabsTrigger>
            <TabsTrigger value="paste">Paste JSON/YAML</TabsTrigger>
            <TabsTrigger value="url">From URL</TabsTrigger>
          </TabsList>

          <TabsContent value="upload">
            <div className="flex flex-col gap-4">
              <Input
                type="file"
                accept=".json,.yaml,.yml"
                onChange={handleFile}
                disabled={loading}
              />
              <p className="text-sm text-muted-foreground">
                Accepts .json, .yaml, or .yml files
              </p>
            </div>
          </TabsContent>

          <TabsContent value="paste">
            <div className="flex flex-col gap-4">
              <Textarea
                placeholder='Paste your OpenAPI spec here (JSON or YAML)...'
                rows={12}
                value={pasteValue}
                onChange={(e) => setPasteValue(e.target.value)}
                className="font-mono text-sm"
                disabled={loading}
              />
              <Button onClick={handlePaste} disabled={loading || !pasteValue.trim()}>
                {loading ? "Parsing..." : "Parse Spec"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="url">
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <Input
                  type="url"
                  placeholder="https://petstore3.swagger.io/api/v3/openapi.json"
                  value={urlValue}
                  onChange={(e) => setUrlValue(e.target.value)}
                  disabled={loading}
                />
                <Button onClick={handleUrl} disabled={loading || !urlValue.trim()}>
                  {loading ? "Fetching..." : "Fetch"}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                The spec is fetched through a proxy to avoid CORS issues.
              </p>
            </div>
          </TabsContent>
        </Tabs>

        {specError && (
          <div className="mt-4 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
            {specError}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
