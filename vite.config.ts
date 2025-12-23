import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Tizen TV 2021 optimized config
export default defineConfig(({ mode }) => ({
  // Use relative paths for file:// protocol (Tizen)
  base: './',
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // ES2015 for Tizen 2021 WebKit
    target: 'es2015',
    cssTarget: 'chrome61',
    // Single CSS file
    cssCodeSplit: false,
    // Aggressive minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: mode === 'production',
        drop_debugger: true,
        passes: 2,
      },
      mangle: {
        safari10: true, // Important for older WebKit
      },
      format: {
        comments: false,
      },
    },
    rollupOptions: {
      output: {
        // Single JS bundle - no code splitting
        manualChunks: undefined,
        inlineDynamicImports: true,
        entryFileNames: 'app.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            return 'app.css';
          }
          return 'assets/[name][extname]';
        },
      },
    },
    // Smaller chunks
    chunkSizeWarningLimit: 500,
    // Source maps off for production
    sourcemap: false,
  },
  // Optimize deps
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
  },
}));
