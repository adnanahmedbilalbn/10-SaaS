export const MERMAID_THEME = {
  theme: "dark" as const,
  themeVariables: {
    darkMode: true,
    background: "#0A1628",
    primaryColor: "#0F1F3D",
    primaryTextColor: "#E8F4FD",
    primaryBorderColor: "#00E5FF",
    lineColor: "#00E5FF",
    secondaryColor: "#0F1F3D",
    tertiaryColor: "#1A2F4A",
    mainBkg: "#0F1F3D",
    nodeBorder: "#00E5FF",
    clusterBkg: "#0A1628",
    titleColor: "#E8F4FD",
    edgeLabelBackground: "#0F1F3D",
    fontFamily: "Fira Code, monospace",
  },
};

export function initMermaidTheme(mermaid: typeof import("mermaid").default) {
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    ...MERMAID_THEME,
    flowchart: {
      htmlLabels: true,
      curve: "basis",
      nodeSpacing: 50,
      rankSpacing: 60,
    },
  });
}
