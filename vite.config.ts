import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],

    build: {
        minify: false,
        manifest: false,
        sourcemap: true,
        rollupOptions: {
            input: {
                main: "cartridges/bm_sfnext_local_dev/cartridge/client/default/js/sfnext/main.jsx",
            },
            output: {
                entryFileNames: "assets/[name].js",
                chunkFileNames: "assets/[name].js",
                assetFileNames: "assets/[name].[ext]",
            },
        },
        outDir:
            "cartridges/bm_sfnext_local_dev/cartridge/static/default/js/sfnext",
    },
});
