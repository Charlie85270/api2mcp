"use client";

import { useAppStore } from "@/lib/store/app-store";
import { Stepper } from "@/components/shared/stepper";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { LogoWordmark } from "@/components/shared/logo";
import { SpecInput } from "@/components/spec-input/spec-input";
import { EndpointBrowser } from "@/components/endpoint-browser/endpoint-browser";
import { ConfigPanel } from "@/components/config/config-panel";
import { PreviewPanel } from "@/components/preview/preview-panel";
import type { Step } from "@/types";

export default function Home() {
  const { currentStep, setStep, spec, selectedEndpoints } = useAppStore();

  const maxReachableStep: Step = !spec
    ? 1
    : selectedEndpoints.size === 0
      ? 2
      : 4;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "API2MCP",
    url: "https://api2mcp.dev",
    description:
      "Convert any OpenAPI/Swagger specification into a fully working MCP server. Visual endpoint selection, live code preview, client-side generation.",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <h1>
              <LogoWordmark />
            </h1>
            <span className="hidden sm:inline text-sm text-muted-foreground">
              OpenAPI → MCP Server
            </span>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            GitHub
          </a>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-4">
        <Stepper
          currentStep={currentStep}
          onStepClick={setStep}
          maxReachableStep={maxReachableStep}
        />
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-8">
        <ErrorBoundary>
          {currentStep === 1 && <SpecInput />}
          {currentStep === 2 && <EndpointBrowser />}
          {currentStep === 3 && <ConfigPanel />}
          {currentStep === 4 && <PreviewPanel />}
        </ErrorBoundary>
      </main>

      <footer className="border-t py-4 text-center text-sm text-muted-foreground">
        Your specs never leave the browser. All generation happens client-side.
      </footer>
    </div>
  );
}
