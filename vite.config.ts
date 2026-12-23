// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Plugin } from "vite";

/**
 * The TanStack devtools transform injects a `data-tsd-source` JSX attribute into
 * every element. react-three-fiber elements (mesh, group, geometries, materials) reject
 * unknown props and throw `Cannot set "data-tsd-source"`, blanking the 3D scene.
 * Strip that attribute from our three.js source transforms and from final client chunks.
 * The chunk pass is required because instrumentation can run after source transforms.
 */
function stripDevtoolsSourceFromR3F(): Plugin {
  const stripSourceAttribute = (code: string) =>
    code
      .replace(/([,{]\s*)["']data-tsd-source["']\s*:\s*(["'])(?:\\.|(?!\2)[^\\])*\2\s*,?/g, "$1")
      .replace(/\bdata-tsd-source\s*=\s*(["'])(?:\\.|(?!\1)[^\\])*\1/g, "");

  return {
    name: "strip-devtools-source-from-r3f",
    enforce: "post",
    transform(code, id) {
      if (!/src[\\/](components[\\/]three[\\/]|components[\\/]HouseViewer3D)/.test(id)) return null;
      if (!code.includes("data-tsd-source")) return null;
      return {
        code: stripSourceAttribute(code),
        map: null,
      };
    },
    renderChunk(code) {
      if (!code.includes("data-tsd-source")) return null;
      return {
        code: stripSourceAttribute(code),
        map: null,
      };
    },
  };
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [stripDevtoolsSourceFromR3F()],
  },
});
