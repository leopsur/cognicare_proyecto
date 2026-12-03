"""MCP de sistema de archivos para el proyecto CogniCare AI.

Permite al modelo listar, leer, buscar y escribir archivos DENTRO de la carpeta
del proyecto. Todas las rutas se validan para impedir salirse del arbol.
"""

import os

from mcp_base import servir

RAIZ = os.path.realpath(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IGNORADOS = {".git", "node_modules", "__pycache__", ".opencode"}


def ruta_segura(relativa):
    if not relativa:
        raise ValueError("Indica una ruta relativa dentro del proyecto")
    absoluta = os.path.realpath(os.path.join(RAIZ, relativa))
    if absoluta != RAIZ and not absoluta.startswith(RAIZ + os.sep):
        raise ValueError("La ruta debe estar dentro del proyecto")
    return absoluta


def listar_archivos(args):
    relativa = args.get("ruta") or "."
    base = ruta_segura(relativa)
    if not os.path.isdir(base):
        raise ValueError("No es una carpeta: " + relativa)
    encontrados = []
    for actual, directorios, archivos in os.walk(base):
        directorios[:] = [d for d in directorios if d not in IGNORADOS]
        for archivo in archivos:
            ruta = os.path.join(actual, archivo)
            encontrados.append(os.path.relpath(ruta, RAIZ))
    encontrados.sort()
    return "\n".join(encontrados[:300]) or "(carpeta vacia)"


def leer_archivo(args):
    absoluta = ruta_segura(args.get("ruta"))
    if not os.path.isfile(absoluta):
        raise ValueError("No es un archivo: " + args.get("ruta"))
    with open(absoluta, "r", encoding="utf-8", errors="replace") as manejador:
        contenido = manejador.read()
    if len(contenido) > 30000:
        contenido = contenido[:30000] + "\n... (truncado)"
    return contenido


def buscar_texto(args):
    texto = (args.get("texto") or "").strip()
    if not texto:
        raise ValueError("Indica el texto a buscar en 'texto'")
    base = ruta_segura(args.get("ruta") or ".")
    coincidencias = []
    for actual, directorios, archivos in os.walk(base):
        directorios[:] = [d for d in directorios if d not in IGNORADOS]
        for archivo in archivos:
            ruta = os.path.join(actual, archivo)
            try:
                with open(ruta, "r", encoding="utf-8", errors="ignore") as manejador:
                    for numero, linea in enumerate(manejador, 1):
                        if texto.lower() in linea.lower():
                            rel = os.path.relpath(ruta, RAIZ)
                            coincidencias.append(f"{rel}:{numero}: {linea.strip()[:160]}")
            except (OSError, UnicodeError):
                continue
    return "\n".join(coincidencias[:100]) or "(sin coincidencias)"


def escribir_archivo(args):
    absoluta = ruta_segura(args.get("ruta"))
    contenido = args.get("contenido")
    if contenido is None:
        raise ValueError("Indica el contenido en 'contenido'")
    os.makedirs(os.path.dirname(absoluta), exist_ok=True)
    with open(absoluta, "w", encoding="utf-8") as manejador:
        manejador.write(contenido)
    return "Archivo escrito: " + os.path.relpath(absoluta, RAIZ)


HERRAMIENTAS = {
    "listar_archivos": {
        "description": "Lista archivos del proyecto (opcionalmente desde una subcarpeta).",
        "inputSchema": {
            "type": "object",
            "properties": {"ruta": {"type": "string", "description": "Carpeta, por defecto '.'"}},
            "additionalProperties": False,
        },
        "handler": listar_archivos,
    },
    "leer_archivo": {
        "description": "Lee un archivo de texto del proyecto.",
        "inputSchema": {
            "type": "object",
            "properties": {"ruta": {"type": "string", "description": "Ruta relativa al proyecto"}},
            "required": ["ruta"],
            "additionalProperties": False,
        },
        "handler": leer_archivo,
    },
    "buscar_texto": {
        "description": "Busca una cadena de texto en todos los archivos del proyecto.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "texto": {"type": "string", "description": "Texto a buscar"},
                "ruta": {"type": "string", "description": "Carpeta donde buscar, por defecto '.'"},
            },
            "required": ["texto"],
            "additionalProperties": False,
        },
        "handler": buscar_texto,
    },
    "escribir_archivo": {
        "description": "Escribe/sobrescribe un archivo dentro del proyecto.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "ruta": {"type": "string", "description": "Ruta relativa al proyecto"},
                "contenido": {"type": "string", "description": "Contenido a escribir"},
            },
            "required": ["ruta", "contenido"],
            "additionalProperties": False,
        },
        "handler": escribir_archivo,
    },
}

servir("cognicare-files", "1.0.0", HERRAMIENTAS)
