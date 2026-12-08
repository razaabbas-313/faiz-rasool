import { defineConfig } from "vite";
import { agent } from "./src/config/agent.js";

// Injects SEO / Open Graph tags from src/config/agent.js at build time.
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const seo = () => ({
  name: "agent-seo",
  transformIndexHtml(html) {
    return html
      .replaceAll("%SITE_TITLE%", esc(agent.siteTitle))
      .replaceAll("%SITE_DESC%", esc(agent.siteDescription))
      .replaceAll("%SITE_URL%", esc(agent.siteUrl))
      .replaceAll("%THEME%", agent.theme.navy);
  },
});

export default defineConfig({
  plugins: [seo()],
  build: {
    target: "es2020",
  },
});
