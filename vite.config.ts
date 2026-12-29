import { defineConfig } from "vite";
import gzipPlugin from "rollup-plugin-gzip";
import minifyHTML from "rollup-plugin-minify-html-template-literals";
import { brotliCompressSync } from "zlib";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import loadVersion from "vite-plugin-package-version";
import { viteSingleFile } from "vite-plugin-singlefile";
import { minifyHtml as ViteMinifyHtml } from "vite-plugin-html";
import stripBanner from "rollup-plugin-strip-banner";
import replace from "@rollup/plugin-replace";
import { resolve } from "path";

// The pages this project can build. Choose one with KEYPAD=general (default), dsc or vista.
//   source: the keypad in src/    output: the published file name    device: used by the development server
// Don't use vite's --mode for this. Any mode other than "production" builds the larger development code.
const keypads = {
  general: { source: "esp-keypad", output: "www_v3", device: "http://vistaalarmtest1.local" },
  dsc: { source: "dsc-keypad", output: "www_v3_dsc", device: "http://dscalarmc3idf.local" },
  vista: { source: "vista-keypad", output: "www_v3_vista", device: "http://vistaalarmtest1.local" },
};
const name = process.env.KEYPAD || "general";
const keypad = keypads[name];
if (!keypad) {
  throw new Error(`Unknown KEYPAD "${name}". Use ${Object.keys(keypads).join(", ")}.`);
}

// The development server forwards the page's requests to a device: PROXY_TARGET=mydevice.local npm run dev:dsc
const target = process.env.PROXY_TARGET || keypad.device;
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

export default defineConfig({
  clearScreen: false,
  resolve: {
    alias: { "@keypad": resolve(__dirname, `src/${keypad.source}.ts`) },
  },
  plugins: [
    {
      ...nodeResolve({ exportConditions: ["development"] }),
      enforce: "pre",
      apply: "start",
    },
    stripBanner(),
    loadVersion(),
    { ...minifyHTML(), enforce: "pre", apply: "build" },
    //
    {
      ...ViteMinifyHtml({ removeComments: true }),
      enforce: "post",
      apply: "build",
    },
    replace({
      "@license": "license",
      "Value passed to 'css' function must be a 'css' function result:":
        "use css function",
      "Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.":
        "Use unsafeCSS",
      delimiters: ["", ""],
      preventAssignment: true,
    }),
    viteSingleFile(),
    {
      ...gzipPlugin({
        filter: /\.(js|css|html|svg)$/,
        additionalFiles: [],
        customCompression: (content) =>
          brotliCompressSync(Buffer.from(content)),
        fileName: ".br",
      }),
      enforce: "post",
      apply: "build",
    },
    {
      ...gzipPlugin({ filter: /\.(js|css|html|svg)$/ }),
      enforce: "post",
      apply: "build",
    },
  ],
  build: {
    minify: "terser", // smaller than the default, esbuild
    terserOptions: { compress: { passes: 2 } },
    brotliSize: false,
    // cssCodeSplit: true,
    outDir: `_static/${name}`,
    polyfillModulePreload: false,
    rollupOptions: {
      output: {
        manualChunks: (chunk) => {
          return "vendor";
        }, // create one js bundle,
        chunkFileNames: "[name].js",
        assetFileNames: "www[extname]",
        entryFileNames: `${keypad.output}.js`,
      },
    },
  },
  server: {
    open: "/", // auto open browser in dev mode
    host: true, // dev on local and network
    port: 5001,
    strictPort: true,
    proxy: {
      "/events": to_device,
      "/api": to_device,
      "/alarm_panel": to_device,
      "/update": to_device,
    },
  },
});
