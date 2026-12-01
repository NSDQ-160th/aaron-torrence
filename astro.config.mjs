import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://aaron-torrence.pages.dev",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  server: {
    host: "127.0.0.1",
    port: 4321,
  },
});
