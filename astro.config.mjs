import { defineConfig } from "astro/config";

// GitHub Pages serves the site from /<repository name>/. Set both when publishing:
//   SITE=https://<user>.github.io BASE=/ctfa-mockup npm run build
export default defineConfig({
  site: process.env.SITE ?? "http://localhost:4321",
  base: process.env.BASE ?? "/",
  trailingSlash: "always",
  devToolbar: { enabled: false },
});
