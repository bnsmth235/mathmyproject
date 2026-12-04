import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://mathmyproject.com",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    sitemap({ filter: (url) => !new URL(url).pathname.startsWith("/404") }),
  ],
});
