import { Plugin } from "@opencode/plugin"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

/**
 * Plugin 2 — CogniCare API Guard
 * Detecta desincronizaciones entre el frontend, Render y el backend:
 * URLs del API en frontend/app.js, health check/CORS en render.yaml y rutas
 * definidas en backend/server.js. Sustituye a la antigua comprobación con
 * docker-compose.yml y backend_ejemplo/, ya retirados del proyecto.
 */
export default Plugin.define({
  id: "cognicare.api-guard",
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.add({
        name: "cognicare_verificar_config",
        description:
          "Verifica que las URLs del API de frontend/app.js sean coherentes con render.yaml (health check y CORS_ORIGIN) y lista las rutas definidas en backend/server.js. Usalo antes de dar por terminado un cambio de URLs, CORS o rutas.",
        input: { type: "object", properties: {}, additionalProperties: false },
        options: { codemode: true },
        execute: async () => {
          const directorio = ctx.location.directory
          const [app, render, servidor] = await Promise.all([
            readFile(join(directorio, "frontend/app.js"), "utf8"),
            readFile(join(directorio, "render.yaml"), "utf8"),
            readFile(join(directorio, "backend/server.js"), "utf8"),
          ])

          const urlsApi = [...new Set(
            [...app.matchAll(/https?:\/\/[^'"`\s]+?\/api/g)].map((m) => m[0]),
          )]
          const healthCheck = render.match(/healthCheckPath:\s*(\S+)/)?.[1] ?? "(no encontrado)"
          const corsOrigin = render.match(/CORS_ORIGIN[\s\S]*?value:\s*"([^"]+)"/)?.[1]
            ?? render.match(/CORS_ORIGIN[\s\S]*?value:\s*(\S+)/)?.[1]
            ?? "(no encontrado)"
          const frontendRender = render.match(/name:\s*(cognicare-leopsur-frontend)/)?.[1] ?? "(no encontrado)"
          const corsIncluyeFrontend = corsOrigin.includes(`${frontendRender}.onrender.com`)

          const rutas = [
            ...servidor.matchAll(/app\.(get|post|put|delete)\(\s*['"]([^'"]+)['"]/g),
          ].map((m) => `${m[1].toUpperCase()} ${m[2]}`)
          const rutasSet = new Set(rutas)
          const healthOk = rutasSet.has(`GET ${healthCheck}`)
          const ok = healthOk && corsIncluyeFrontend

          const lineas = [
            `URLs del API en frontend/app.js: ${urlsApi.join(", ") || "(ninguna)"}`,
            `healthCheckPath en render.yaml: ${healthCheck} (${healthOk ? "existe en el backend" : "NO existe como ruta GET"})`,
            `CORS_ORIGIN incluye https://${frontendRender}.onrender.com: ${corsIncluyeFrontend ? "sí" : "no"}`,
            `Resultado: ${ok ? "OK — configuracion coherente" : "REVISAR — desincronizacion de configuracion"}`,
            "",
            "Rutas del API:",
            ...rutas.map((r) => "  - " + r),
          ]
          return { content: lineas.join("\n") }
        },
      })
    })
  },
})
