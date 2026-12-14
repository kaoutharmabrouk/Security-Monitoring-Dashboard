import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "src/index.js",
      name: "SecMonitor",
      formats: ["es", "iife"],
      fileName: (format) => format === "iife" ? "sec-monitor.iife.js" : "sec-monitor.js",
      cssFileName: "sec-monitor",
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.name?.endsWith(".css") ? "sec-monitor.css" : "assets/[name][extname]",
      },
    },
  },
});
