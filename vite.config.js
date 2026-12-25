import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync, copyFileSync } from "node:fs";
const notices = ["react", "react-dom", "scheduler", "lucide-react"]
  .map(
    (name) =>
      name +
      "\n" +
      readFileSync(
        new URL("./node_modules/" + name + "/LICENSE", import.meta.url),
        "utf8",
      ),
  )
  .join("\n\n");
export default defineConfig({
  root: "src",
  base: "./",
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: "standalone-release",
      apply: "build",
      transformIndexHtml(html) {
        return html.replace("</html>", "<!--\n" + notices + "\n-->\n</html>");
      },
      closeBundle() {
        copyFileSync(
          new URL("./dist/index.html", import.meta.url),
          new URL("./index.html", import.meta.url),
        );
      },
    },
  ],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    copyPublicDir: false,
    reportCompressedSize: false,
  },
});
