import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "API2MCP — Convert OpenAPI specs into MCP servers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#09090b",
          fontFamily: "system-ui, sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Grid pattern background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Gradient orb top-right */}
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -80,
            width: 500,
            height: 500,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)",
            display: "flex",
          }}
        />

        {/* Gradient orb bottom-left */}
        <div
          style={{
            position: "absolute",
            bottom: -160,
            left: -60,
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)",
            display: "flex",
          }}
        />

        {/* Main content */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            flex: 1,
            padding: "60px 72px",
            gap: 56,
            position: "relative",
          }}
        >
          {/* Left: Text */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: 1,
              gap: 20,
            }}
          >
            {/* Logo mark */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26,
                  fontWeight: 800,
                  color: "#09090b",
                }}
              >
                A
              </div>
              <span style={{ fontSize: 26, fontWeight: 800, color: "rgba(255,255,255,0.8)", letterSpacing: "-0.01em" }}>
                API2MCP
              </span>
            </div>

            {/* Title */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <span
                style={{
                  fontSize: 56,
                  fontWeight: 800,
                  color: "white",
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                }}
              >
                OpenAPI →
              </span>
              <span
                style={{
                  fontSize: 56,
                  fontWeight: 800,
                  background: "linear-gradient(135deg, #60a5fa, #a78bfa)",
                  backgroundClip: "text",
                  color: "transparent",
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                }}
              >
                MCP Server
              </span>
            </div>

            {/* Subtitle */}
            <span
              style={{
                fontSize: 20,
                color: "rgba(255,255,255,0.45)",
                lineHeight: 1.5,
                maxWidth: 420,
              }}
            >
              Visual endpoint selection. Live code preview. Client-side generation. No coding required.
            </span>
          </div>

          {/* Right: Code mock */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              width: 420,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                background: "rgba(255,255,255,0.04)",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.08)",
                overflow: "hidden",
              }}
            >
              {/* Window dots */}
              <div
                style={{
                  display: "flex",
                  gap: 7,
                  padding: "14px 18px",
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#ef4444", display: "flex" }} />
                <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#eab308", display: "flex" }} />
                <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#22c55e", display: "flex" }} />
                <span style={{ marginLeft: 12, fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
                  src/tools/list-pets.ts
                </span>
              </div>

              {/* Code lines */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "18px 20px",
                  gap: 4,
                  fontSize: 13,
                  lineHeight: 1.7,
                  fontFamily: "monospace",
                }}
              >
                <span style={{ color: "#c084fc" }}>{"server"}<span style={{ color: "rgba(255,255,255,0.3)" }}>.tool(</span></span>
                <span style={{ color: "rgba(255,255,255,0.3)", paddingLeft: 16 }}>
                  {"  "}<span style={{ color: "#fbbf24" }}>{'"list_pets"'}</span>,
                </span>
                <span style={{ color: "rgba(255,255,255,0.3)", paddingLeft: 16 }}>
                  {"  "}<span style={{ color: "#4ade80" }}>{'"List all pets"'}</span>,
                </span>
                <span style={{ color: "rgba(255,255,255,0.3)", paddingLeft: 16 }}>
                  {"  "}{"{ "}
                  <span style={{ color: "#60a5fa" }}>limit</span>
                  {": z.number() }"},
                </span>
                <span style={{ color: "rgba(255,255,255,0.3)", paddingLeft: 16 }}>
                  {"  "}<span style={{ color: "#c084fc" }}>async</span> (args) {"=> {"}
                </span>
                <span style={{ color: "rgba(255,255,255,0.3)", paddingLeft: 32 }}>
                  {"    "}<span style={{ color: "#c084fc" }}>const</span> res = <span style={{ color: "#c084fc" }}>await</span> client.<span style={{ color: "#60a5fa" }}>get</span>
                  (<span style={{ color: "#fbbf24" }}>url</span>);
                </span>
                <span style={{ color: "rgba(255,255,255,0.3)", paddingLeft: 32 }}>
                  {"    "}<span style={{ color: "#c084fc" }}>return</span> {"{ text: res.data };"}
                </span>
                <span style={{ color: "rgba(255,255,255,0.3)", paddingLeft: 16 }}>{"  }"})</span>
              </div>

              {/* Endpoint badges */}
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  padding: "12px 20px 16px",
                  borderTop: "1px solid rgba(255,255,255,0.06)",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 6, background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.2)" }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#4ade80" }}>GET</span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>/pets</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 6, background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.2)" }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#60a5fa" }}>POST</span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>/pets</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 6, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#f87171" }}>DEL</span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{"/{id}"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0 72px 36px",
            position: "relative",
          }}
        >
          <span style={{ fontSize: 14, color: "rgba(255,255,255,0.2)" }}>
            api2mcp.dev
          </span>
          <span style={{ fontSize: 14, color: "rgba(255,255,255,0.2)" }}>
            Specs never leave your browser
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
