# Provider de IA — CogniCare AI

Ficha visible de los proveedores y modelos de IA realmente utilizados durante el desarrollo. Complementa el apartado **C** de `HERRAMIENTAS_IA.md`.

## ¿Qué es un Provider?

Es el proveedor de modelos de inteligencia artificial que OpenCode utiliza para generar código, texto y razonamiento. OpenCode incluye un catálogo de proveedores y modelos procedente de [models.dev](https://models.dev).

## Proveedores y modelos utilizados

| Proveedor | Modelo (nombre mostrado) | ID exacto en OpenCode | Coste |
|-----------|--------------------------|-----------------------|-------|
| OpenCode (`opencode`) | Big Pickle | `opencode/big-pickle` | Gratis |
| OpenCode (`opencode`) | Nemotron 3.5 Super VL Free | `opencode/nemotron-3.5-super-vl-free` | Gratis |
| OpenRouter (`openrouter`) | ERNIE-5.5-Flash-Preview (free) | `openrouter/baidu/ernie-5.5-flash-preview:free` | Gratis |

- El requisito era **mínimo 1 Provider**: se usaron **2** (`opencode` y `openrouter`) y **3 modelos**.
- Los tres aparecen como `active` en el catálogo y tienen coste 0.
- Modelo activo al finalizar el proyecto: `opencode/big-pickle`.

## ¿Dónde se configura?

En el entorno de OpenCode, **no en el repositorio**:

```text
/connect   → elegir proveedor e introducir credenciales
/models    → seleccionar el modelo
```

Para inspeccionar el catálogo y comprobar los IDs: `opencode models` (o la herramienta `models`). El cambio de modelo no requiere editar ningún archivo del proyecto.

## Credenciales

- Los tres modelos utilizados son variantes `free`, sin coste.
- El proveedor `opencode` funciona aquí **sin API key propia**.
- Para `openrouter`, la credencial se entrega a OpenCode mediante `/connect` o variable de entorno.
- **No hay API keys escritas en el repositorio.** `docker-compose.yml` solo declara `OPENAI_API_KEY: ${OPENAI_API_KEY:-}` con valor vacío por defecto.

## ¿Por qué estos modelos?

- `big-pickle`: modelo por defecto del aula, sin coste, responde en español y conoce HTML/CSS/JS, Node/Express y PostgreSQL.
- `nemotron-3.5-super-vl-free`: variante multimodal (VL) de OpenCode, también gratuita.
- `ernie-5.5-flash-preview:free`: modelo de Baidu disponible en OpenRouter, gratuito, para contrastar con otro proveedor.

## Demostración de uso

Con estos modelos se generaron y depuraron todos los entregables: el backend (`backend_ejemplo/server.js`), las cinco páginas y los archivos JS/CSS del frontend, los dos servidores MCP, los dos plugins y los dos Skills. También se emplearon para interpretar los logs de Docker y localizar el fallo del formulario de registro.

---

## Explicación entendible (nivel alumno)

### 1. La idea básica

OpenCode es el programa desde el que trabajo, pero **por sí solo no piensa**: necesita un modelo de IA que escriba las respuestas. Ese modelo viene de un **Provider** (proveedor).

La analogía sencilla: OpenCode es el **coche**, el Provider es quien te entrega el **motor** y el modelo es el **motor** en sí. Yo conduje el coche con tres motores distintos: Big Pickle, Nemotron y ERNIE.

### 2. Por qué probé más de uno

Cada modelo se comporta de forma diferente: hay unos que responden mejor en español, otros que son gratis y otros que además entienden imágenes (VL = visión). Como la tarea pedía **mínimo 1 Provider**, quise comparar opciones reales y acabé usando **3 modelos de 2 proveedores distintos**. Así se ve que investigué, no que elegí la primera opción sin más.

### 3. Los modelos que usé, en palabras sencillas

| Modelo | Proveedor | Por qué lo destaco |
|--------|-----------|--------------------|
| **Big Pickle** | OpenCode | Es el modelo con el que terminé el proyecto. Es gratis y entiende bien HTML, CSS, JavaScript, Node/Express y PostgreSQL, que es justo lo que usa CogniCare. |
| **Nemotron 3.5 Super VL Free** | OpenCode | También gratis. La "VL" significa que es multimodal: puede trabajar con texto y con imágenes. |
| **ERNIE-5.5-Flash-Preview (free)** | OpenRouter | Gratis y de Baidu. Lo usé para comparar con un modelo de otro proveedor distinto. |

### 4. Dónde se configura (error típico)

**No está en los archivos del proyecto.** Se cambia desde dentro de OpenCode:

```text
/models   → elegir el modelo
/connect  → conectar el proveedor
```

Para comprobarlo: `opencode models`. Si el profesor abre `opencode.json` buscando el Provider, no lo va a encontrar ahí: en ese archivo solo están los MCPs. Eso es normal, no es un olvido.

### 5. En qué se diferencia del resto de herramientas

Aquí está la confusión más habitual en clase:

| Concepto | Qué es, fácil | Analogía | Dónde se ve el archivo |
|----------|---------------|----------|------------------------|
| **Skill** | Instrucciones que le doy al asistente para que siga un procedimiento | Una receta | `.opencode/skills/.../SKILL.md` |
| **MCP** | Herramientas para consultar la base de datos o los archivos | Las manos | `mcp-servers/*.py` |
| **Plugin** | Herramientas extra que añado a OpenCode | Un accesorio | `.opencode/plugins/*/index.js` |
| **Provider** | El modelo de IA que piensa y genera las respuestas | El cerebro | `PROVEEDOR_IA.md` |

Resumen para memorizar: **las Skills mandan, los MCPs miran datos, los Plugins ayudan y el Provider piensa.**

### 6. Seguridad

Los tres modelos son variantes `free`, así que no hubo coste. No escribí ninguna API key en el repositorio: OpenRouter necesita credencial, pero se entrega a OpenCode con `/connect`, no se guarda en el código. En `docker-compose.yml` solo aparece `OPENAI_API_KEY: ${OPENAI_API_KEY:-}`, vacío por defecto.

### 7. Guion por si me lo pregunta el profesor

> "Usé OpenCode como entorno de desarrollo. Un Provider es el servicio que me da el modelo de IA. Yo usé dos proveedores —OpenCode y OpenRouter— con tres modelos gratuitos: Big Pickle, Nemotron 3.5 Super VL Free y ERNIE-5.5-Flash-Preview. Cumplo el mínimo de un Provider. Cambié de modelo con `/models` y lo comprobé con `opencode models`. No guardé claves en el repositorio. Las otras herramientas son distintas: las Skills son instrucciones, los MCPs consultan la BD y los archivos, los Plugins añaden herramientas, y el Provider es el cerebro que las utiliza."
