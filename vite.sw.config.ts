import { defineConfig } from "vite";

// Separate build config for the service worker.
// The service worker must be built as IIFE (not ESM) because it is loaded
// via importScripts() in a classic worker context where ES module import
// statements are not allowed.
export default defineConfig({
    build: {
        minify: false,
        manifest: false,
        sourcemap: true,
        rollupOptions: {
            input: {
                "service-worker":
                    "cartridges/bm_sfnext_local_dev/cartridge/client/default/js/sfnext/service-worker.ts",
            },
            output: {
                format: "iife",
                entryFileNames: "[name].js",
            },
        },
        outDir:
            "cartridges/bm_sfnext_local_dev/cartridge/static/default/js/sfnext",
        // Don't clean the output dir since the main build already wrote to it
        emptyOutDir: false,
    },
});
