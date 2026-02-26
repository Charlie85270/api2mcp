"use client";

import { useState, useMemo } from "react";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { endpointKey } from "@/types";
import type { ParsedEndpoint } from "@/types";

const METHOD_COLORS: Record<string, string> = {
  get: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  post: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  put: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  patch: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  delete: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  head: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  options: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

function MethodBadge({ method }: { method: string }) {
  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-bold uppercase ${METHOD_COLORS[method] || ""}`}>
      {method}
    </span>
  );
}

function EndpointCard({ ep, selected, onToggle }: { ep: ParsedEndpoint; selected: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-start gap-3 rounded-md border p-3 hover:bg-muted/50 transition-colors">
      <Checkbox
        checked={selected}
        onCheckedChange={onToggle}
        className="mt-0.5"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <MethodBadge method={ep.method} />
          <code className="text-sm font-mono truncate">{ep.path}</code>
          {ep.deprecated && <Badge variant="outline" className="text-xs">deprecated</Badge>}
        </div>
        {ep.summary && (
          <p className="mt-1 text-sm text-muted-foreground truncate">{ep.summary}</p>
        )}
        {(ep.parameters.length > 0 || ep.requestBody) && (
          <div className="mt-1 flex gap-1 flex-wrap">
            {ep.parameters.filter(p => p.in === "path").length > 0 && (
              <Badge variant="secondary" className="text-xs">path params</Badge>
            )}
            {ep.parameters.filter(p => p.in === "query").length > 0 && (
              <Badge variant="secondary" className="text-xs">query params</Badge>
            )}
            {ep.requestBody && (
              <Badge variant="secondary" className="text-xs">body</Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function EndpointBrowser() {
  const { endpoints, selectedEndpoints, toggleEndpoint, selectAll, deselectAll, selectByTag, deselectByTag, setStep } = useAppStore();
  const [search, setSearch] = useState("");

  const grouped = useMemo(() => {
    const groups: Record<string, ParsedEndpoint[]> = {};
    for (const ep of endpoints) {
      const tags = ep.tags.length > 0 ? ep.tags : ["Untagged"];
      for (const tag of tags) {
        if (!groups[tag]) groups[tag] = [];
        groups[tag].push(ep);
      }
    }
    return groups;
  }, [endpoints]);

  const filteredGroups = useMemo(() => {
    if (!search.trim()) return grouped;
    const q = search.toLowerCase();
    const result: Record<string, ParsedEndpoint[]> = {};
    for (const [tag, eps] of Object.entries(grouped)) {
      const filtered = eps.filter(
        (ep) =>
          ep.path.toLowerCase().includes(q) ||
          ep.summary?.toLowerCase().includes(q) ||
          ep.operationId?.toLowerCase().includes(q) ||
          ep.method.includes(q)
      );
      if (filtered.length > 0) result[tag] = filtered;
    }
    return result;
  }, [grouped, search]);

  const tagKeys = Object.keys(filteredGroups).sort();

  const isTagFullySelected = (tag: string) => {
    const eps = filteredGroups[tag];
    return eps?.every((ep) => selectedEndpoints.has(endpointKey(ep))) ?? false;
  };

  const toggleTag = (tag: string) => {
    if (isTagFullySelected(tag)) {
      deselectByTag(tag);
    } else {
      selectByTag(tag);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">Select Endpoints</h2>
          <span className="text-sm text-muted-foreground">
            {selectedEndpoints.size} of {endpoints.length} selected
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={selectAll}>
            Select All
          </Button>
          <Button variant="outline" size="sm" onClick={deselectAll}>
            Deselect All
          </Button>
        </div>
      </div>

      <Input
        placeholder="Search endpoints by path, summary, or method..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <ScrollArea className="h-[calc(100vh-320px)] min-h-[400px]">
        <Accordion type="multiple" defaultValue={tagKeys} className="space-y-2">
          {tagKeys.map((tag) => (
            <AccordionItem key={tag} value={tag} className="border rounded-lg">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={isTagFullySelected(tag)}
                    onCheckedChange={() => toggleTag(tag)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span className="font-medium">{tag}</span>
                  <Badge variant="secondary">{filteredGroups[tag].length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-3">
                <div className="flex flex-col gap-2">
                  {filteredGroups[tag].map((ep) => (
                    <EndpointCard
                      key={endpointKey(ep)}
                      ep={ep}
                      selected={selectedEndpoints.has(endpointKey(ep))}
                      onToggle={() => toggleEndpoint(endpointKey(ep))}
                    />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </ScrollArea>

      <Separator />
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(1)}>
          Back
        </Button>
        <Button onClick={() => setStep(3)} disabled={selectedEndpoints.size === 0}>
          Continue to Configure
        </Button>
      </div>
    </div>
  );
}
