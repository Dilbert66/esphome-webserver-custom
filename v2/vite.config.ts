// Builds the older "version 2" page (www.js). This is a frozen, separate codebase from the
// keypad pages in ../src; see README.md in this folder before changing or publishing it.
import { defineConfig } from "vite";
import { resolve } from "path";
import gzipPlugin from "rollup-plugin-gzip";
import minifyHTML from "rollup-plugin-minify-html-template-literals";
import { brotliCompressSync } from "zlib";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import loadVersion from "vite-plugin-package-version";
import { viteSingleFile } from "vite-plugin-singlefile";
import { minifyHtml as ViteMinifyHtml } from "vite-plugin-html";
import stripBanner from "rollup-plugin-strip-banner";
import replace from "@rollup/plugin-replace";

// The development server forwards the page's requests to a device: PROXY_TARGET=mydevice.local npm run dev:v2
const target = process.env.PROXY_TARGET || "http://dscalarmc3idf.local";
const device = new URL(target.includes("://") ? target : `http://${target}`).origin;
const to_device = {
  target: device,
  changeOrigin: true,
  configure: (proxy) => {
    // The device refuses requests from other sites. Ours come from this server, so show them as the device's own.
    proxy.on("proxyReq", (proxyReq, req) => {
      if (req.headers.origin === `http://${req.headers.host}`) {
        proxyReq.setHeader("origin", device);
      }
    });
  },
};
const forward = {};
for (const path of ["/light", "/select", "/cover", "/switch", "/button", "/fan", "/lock",
  "/number", "/climate", "/events", "/text", "/date", "/time", "/alarm_panel", "/api"]) {
  forward[path] = to_device;
}

export default defineConfig({
  root: __dirname,
  clearScreen: false,
  plugins: [
    { ...nodeResolve({ exportConditions: ["development"] }), enforce: "pre", apply: "start" },
    stripBanner(),
    loadVersion(),
    { ...minifyHTML(), enforce: "pre", apply: "build" },
    { ...ViteMinifyHtml({ removeComments: true }), enforce: "post", apply: "build" },
    replace({
      "@license": "license",
      "Value passed to 'css' function must be a 'css' function result:": "use css function",
      "Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.": "Use unsafeCSS",
      delimiters: ["", ""],
      preventAssignment: true,
    }),
    viteSingleFile(),
    {
      ...gzipPlugin({
        filter: /\.(js|css|html|svg)$/,
        additionalFiles: [],
        customCompression: (content) => brotliCompressSync(Buffer.from(content)),
        fileName: ".br",
      }),
      enforce: "post",
      apply: "build",
    },
    { ...gzipPlugin({ filter: /\.(js|css|html|svg)$/ }), enforce: "post", apply: "build" },
  ],
  build: {
    brotliSize: false,
    outDir: resolve(__dirname, "../_static/v2"),
    emptyOutDir: true,
    polyfillModulePreload: false,
    rollupOptions: {
      output: {
        manualChunks: () => "vendor", // one js bundle
        chunkFileNames: "[name].js",
        assetFileNames: "www[extname]",
        entryFileNames: "www.js",
      },
    },
  },
  server: {
    open: "/",
    host: true,
    port: 5001,
    strictPort: true,
    proxy: forward,
  },
});
