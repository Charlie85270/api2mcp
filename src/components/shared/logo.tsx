export function LogoIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="32" height="32" rx="8" className="fill-foreground" />
      <text
        x="16"
        y="22.5"
        textAnchor="middle"
        className="fill-background"
        style={{ fontSize: 20, fontWeight: 800, fontFamily: "var(--font-outfit), system-ui, sans-serif" }}
      >
        A
      </text>
    </svg>
  );
}

export function LogoWordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <LogoIcon />
      <span className="font-logo text-[1.3rem] font-extrabold tracking-tight text-foreground">
        API2MCP
      </span>
    </div>
  );
}
