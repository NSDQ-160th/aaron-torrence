import { defineConfig } from "vite";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  build: {
    outDir: resolve(root, "studio-dist"),
    emptyOutDir: true,
    lib: {
      entry: resolve(root, "studio/main.js"),
      name: "StudioBundle",
      formats: ["iife"],
      fileName: () => "studio.js",
    },
    target: "es2020",
    minify: "esbuild",
  },
});
