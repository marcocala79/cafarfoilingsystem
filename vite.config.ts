import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Static prerendering (SSG) — build both language routes to static HTML.
  ssgOptions: {
    script: "async",
    formatting: "minify",
    includedRoutes: () => [
      "/", "/it", "/privacy", "/it/privacy", "/simulator", "/it/simulatore",
      "/quote", "/it/preventivo", "/press", "/it/stampa",
      // Prerendered only so /admin is served as its own page instead of
      // falling back to the home page HTML. Its content is the login form.
      "/admin",
    ],
  },
}));
