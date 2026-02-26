"use client";

import { useAppStore } from "@/lib/store/app-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { TransportType } from "@/types";

export function ConfigPanel() {
  const { serverConfig, updateServerConfig, authConfig, setAuthConfig, setStep } = useAppStore();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Server Configuration</CardTitle>
          <CardDescription>Configure how the generated MCP server will work.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="server-name">Server Name</Label>
              <Input
                id="server-name"
                value={serverConfig.name}
                onChange={(e) => updateServerConfig({ name: e.target.value })}
                placeholder="my-api-server"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transport">Transport</Label>
              <Select
                value={serverConfig.transport}
                onValueChange={(v) => updateServerConfig({ transport: v as TransportType })}
              >
                <SelectTrigger id="transport">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stdio">Stdio (default)</SelectItem>
                  <SelectItem value="http">HTTP (SSE)</SelectItem>
                  <SelectItem value="both">Both</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={serverConfig.description}
              onChange={(e) => updateServerConfig({ description: e.target.value })}
              placeholder="A brief description of this MCP server"
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {authConfig.schemes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Authentication</CardTitle>
            <CardDescription>
              Auto-detected from your spec. Edit environment variable names as needed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {authConfig.schemes.map((scheme, i) => (
              <div key={scheme.name} className="flex items-center gap-4">
                <div className="flex-1 space-y-1">
                  <Label className="text-sm font-medium">{scheme.name}</Label>
                  <p className="text-xs text-muted-foreground">
                    {scheme.type === "http" ? `HTTP ${scheme.scheme}` : scheme.type}
                    {scheme.in ? ` (in ${scheme.in})` : ""}
                  </p>
                </div>
                <div className="w-48">
                  <Input
                    value={scheme.envVarName}
                    onChange={(e) => {
                      const updated = [...authConfig.schemes];
                      updated[i] = { ...updated[i], envVarName: e.target.value };
                      setAuthConfig({ ...authConfig, schemes: updated });
                    }}
                    placeholder="ENV_VAR_NAME"
                    className="font-mono text-sm"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Accordion type="single" collapsible>
        <AccordionItem value="advanced">
          <AccordionTrigger className="text-sm font-medium">
            Advanced Settings
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="base-url">Base URL Override</Label>
                <Input
                  id="base-url"
                  value={serverConfig.baseUrl}
                  onChange={(e) => updateServerConfig({ baseUrl: e.target.value })}
                  placeholder="https://api.example.com/v1"
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeout">Timeout (ms)</Label>
                <Input
                  id="timeout"
                  type="number"
                  value={serverConfig.timeout}
                  onChange={(e) => updateServerConfig({ timeout: parseInt(e.target.value) || 30000 })}
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Separator />
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(2)}>
          Back
        </Button>
        <Button onClick={() => setStep(4)}>
          Generate & Preview
        </Button>
      </div>
    </div>
  );
}
