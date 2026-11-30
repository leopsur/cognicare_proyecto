# Capturas — CogniCare AI

Capturas generadas el **30/11/2026** para el informe de la tarea.

- Los PNG de terminal se renderizaron a partir de **salidas reales** de los comandos y herramientas. Cada PNG tiene su `.txt` con el texto exacto.
- Las capturas de la aplicación son páginas reales servidas por Nginx en `http://localhost`.
- Las capturas `07a`–`07d` se obtuvieron recorriendo la aplicación real: formulario de registro relleno, login real con el usuario de prueba, selección de especialidad, médico y horario, y confirmación de la cita generada.

## Índice

| Archivo | Contenido |
|---|---|
| `01-estructura-carpetas.png` | Árbol de `.opencode/skills/`, `.opencode/plugins/`, `mcp-servers/` y `opencode.json` |
| `02a-skill-md.png` | Contenido completo de `.opencode/skills/cognicare-verificacion/SKILL.md` |
| `02b-opencode-json.png` | Contenido de `opencode.json` con los dos MCP locales |
| `03-mcp-plugin-list.png` | Salida real de `opencode mcp list` y `opencode plugin list` |
| `04-herramientas-plugins.png` | Salida real de `cognicare_estado_stack` y `cognicare_verificar_config` |
| `05-curl-registro-login.png` | `POST /api/registro` y `POST /api/login` con respuestas y códigos HTTP reales |
| `06-modelos.png` | Los tres modelos usados, verificados con `opencode models` |
| `07a-registro.png` | Página de registro con los datos del usuario de prueba rellenados |
| `07b-login.png` | Página de inicio de sesión con las credenciales del usuario de prueba |
| `07c-citas.png` | Página de citas tras el login real, con especialidad, médico y horario seleccionados, formulario e historial |
| `07d-confirmacion.png` | Página de cita confirmada tras enviar el formulario, con los datos reales de la cita |

## Modelos incluidos en `06-modelos.png`

```text
opencode/big-pickle
opencode/nemotron-3.5-super-vl-free
openrouter/baidu/ernie-5.5-flash-preview:free
```

La captura muestra los IDs reales del catálogo (`opencode models`). No es una foto de la TUI interactiva `/models`, sino la lista verificada de los tres modelos utilizados.
