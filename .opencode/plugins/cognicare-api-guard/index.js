import { Plugin } from "@opencode/plugin"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

/**
 * Plugin 2 — CogniCare API Guard
 * Detecta desincronizaciones de configuracion entre el frontend y Docker,
 * ademas de verificar que las rutas del API esten definidas en el backend.
 * Previene el error clasico: cambiar el puerto en docker-compose.yml sin
 * actualizar API_BASE en frontend/app.js.
 */
export default Plugin.define({
  id: "cognicare.api-guard",
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.add({
        name: "cognicare_verificar_config",
        description:
          "Verifica que API_BASE de frontend/app.js coincida con el puerto publicado del backend en docker-compose.yml y lista las rutas definidas en server.js. Usalo antes de dar por terminado un cambio de puertos o rutas.",
        input: { type: "object", properties: {}, additionalProperties: false },
        options: { codemode: true },
        execute: async () => {
          const directorio = ctx.location.directory
          const [app, compose, servidor] = await Promise.all([
            readFile(join(directorio, "frontend/app.js"), "utf8"),
            readFile(join(directorio, "docker-compose.yml"), "utf8"),
            readFile(join(directorio, "backend_ejemplo/server.js"), "utf8"),
          ])

          const apiBase = app.match(/API_BASE\s*=\s*['"]([^'"]+)['"]/)?.[1] ?? "(no encontrado)"
          const puertoFrontend = apiBase.match(/:(\d+)/)?.[1] ?? "(no detectado)"
          const puertosBackend = [...compose.matchAll(/"(\d+):3000"/g)].map((m) => m[1])
          const coincide = puertosBackend.includes(puertoFrontend)

          const rutas = [
            ...servidor.matchAll(/app\.(get|post|put|delete)\(\s*['"]([^'"]+)['"]/g),
          ].map((m) => `${m[1].toUpperCase()} ${m[2]}`)

          const lineas = [
            `API_BASE: ${apiBase}`,
            `Puerto en app.js: ${puertoFrontend}`,
            `Puertos del backend en docker-compose.yml: ${puertosBackend.join(", ") || "(ninguno)"}`,
            `Resultado: ${coincide ? "OK — coinciden" : "DESINCRONIZADO — revisar puertos"}`,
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
