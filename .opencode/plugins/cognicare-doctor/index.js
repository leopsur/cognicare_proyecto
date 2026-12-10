import { Plugin } from "@opencode/plugin"
import { execFileSync } from "node:child_process"

/**
 * Plugin 1 — CogniCare Doctor
 * Anade una herramienta que revisa el estado real de los 3 contenedores y
 * comprueba que la API responda. Sirve para diagnosticar incidencias como
 * "no registra" o "no carga la web" sin salir del asistente.
 */
export default Plugin.define({
  id: "cognicare.doctor",
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.add({
        name: "cognicare_estado_stack",
        description:
          "Comprueba el estado de db/backend/frontend con docker compose ps y verifica que GET /api/especialidades responda. Usalo cuando la web no cargue o el registro falle.",
        input: { type: "object", properties: {}, additionalProperties: false },
        options: { codemode: true },
        execute: async () => {
          const directorio = ctx.location.directory
          let contenedores
          try {
            contenedores = execFileSync(
              "docker",
              ["compose", "ps", "--format", "table {{.Service}}\t{{.Status}}"],
              { cwd: directorio, encoding: "utf8", timeout: 15000 },
            )
          } catch (error) {
            contenedores = "No se pudo ejecutar docker compose ps: " + error.message
          }

          let api
          try {
            const respuesta = await fetch("http://localhost:3000/api/especialidades", {
              signal: AbortSignal.timeout(8000),
            })
            const cuerpo = await respuesta.text()
            api = `HTTP ${respuesta.status} — ${cuerpo.slice(0, 160)}`
          } catch (error) {
            api = "Sin respuesta: " + error.message
          }

          return { content: `CONTENEDORES\n${contenedores}\n\nAPI\n${api}` }
        },
      })
    })
  },
})
