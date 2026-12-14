import { Plugin } from "@opencode/plugin"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

/**
 * Plugin 1 — CogniCare Doctor
 * Revisa el estado real del stack sin depender de docker-compose (retirado
 * del proyecto): comprueba que render.yaml declara los tres servicios y que
 * la API responde en local (localhost:3000) y en producción (Render).
 * Sirve para diagnosticar "no registra" o "no carga la web" sin salir del
 * asistente.
 */
export default Plugin.define({
  id: "cognicare.doctor",
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.add({
        name: "cognicare_estado_stack",
        description:
          "Comprueba que render.yaml declara BD, backend y frontend, y verifica que GET /api/especialidades responda en local (localhost:3000) y en produccion (Render). Usalo cuando la web no cargue o el registro falle.",
        input: { type: "object", properties: {}, additionalProperties: false },
        options: { codemode: true },
        execute: async () => {
          const directorio = ctx.location.directory
          let render
          try {
            const texto = await readFile(join(directorio, "render.yaml"), "utf8")
            const servicios = ["cognicare-leopsur-db", "cognicare-leopsur-backend", "cognicare-leopsur-frontend"]
              .map((n) => `${n}: ${texto.includes(n) ? "declarado" : "NO declarado"}`)
            render = servicios.join("\n")
          } catch (error) {
            render = "No se pudo leer render.yaml: " + error.message
          }

          async function comprobar(label, url) {
            try {
              const respuesta = await fetch(url, { signal: AbortSignal.timeout(15000) })
              const cuerpo = await respuesta.text()
              return `${label}: HTTP ${respuesta.status} — ${cuerpo.slice(0, 120)}`
            } catch (error) {
              return `${label}: Sin respuesta (${error.message})`
            }
          }

          const apiLocal = await comprobar("API local", "http://localhost:3000/api/especialidades")
          const apiProd = await comprobar(
            "API produccion (Render)",
            "https://cognicare-leopsur-backend.onrender.com/api/especialidades",
          )

          return { content: `RENDER (render.yaml)\n${render}\n\nAPI\n${apiLocal}\n${apiProd}` }
        },
      })
    })
  },
})
