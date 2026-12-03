"""Base minimale de servidor MCP sobre stdio (JSON-RPC 2.0).

Solo usa la biblioteca estandar de Python. OpenCode conecta servers locales
por stdio y habla el protocolo MCP clasico (`initialize`, `tools/list`,
`tools/call`), que es lo que implementa este modulo.
"""

import json
import sys


def _enviar(mensaje):
    sys.stdout.write(json.dumps(mensaje, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def _ok(id_peticion, resultado):
    _enviar({"jsonrpc": "2.0", "id": id_peticion, "result": resultado})


def _error(id_peticion, codigo, mensaje):
    _enviar({"jsonrpc": "2.0", "id": id_peticion,
             "error": {"code": codigo, "message": mensaje}})


def servir(nombre, version, herramientas):
    """Bucle principal. `herramientas` mapea nombre -> definicion con handler."""
    for linea in sys.stdin:
        linea = linea.strip()
        if not linea:
            continue
        try:
            peticion = json.loads(linea)
        except json.JSONDecodeError:
            continue

        metodo = peticion.get("method")
        id_peticion = peticion.get("id")

        if metodo == "initialize":
            _ok(id_peticion, {
                "protocolVersion": "2025-06-18",
                "capabilities": {"tools": {}},
                "serverInfo": {"name": nombre, "version": version},
            })
        elif metodo in ("notifications/initialized", "notifications/cancelled"):
            continue
        elif metodo == "ping":
            _ok(id_peticion, {})
        elif metodo == "tools/list":
            definiciones = [
                {clave: valor for clave, valor in herramienta.items()
                 if clave != "handler"} | {"name": nombre}
                for nombre, herramienta in herramientas.items()
            ]
            _ok(id_peticion, {"tools": definiciones})
        elif metodo == "tools/call":
            parametros = peticion.get("params") or {}
            herramienta = herramientas.get(parametros.get("name"))
            if herramienta is None:
                _error(id_peticion, -32602, "Herramienta no encontrada")
                continue
            try:
                texto = herramienta["handler"](parametros.get("arguments") or {})
                _ok(id_peticion, {"content": [{"type": "text", "text": str(texto)}]})
            except Exception as excepcion:  # se devuelve al modelo como error de tool
                _ok(id_peticion, {
                    "content": [{"type": "text", "text": "Error: " + str(excepcion)}],
                    "isError": True,
                })
        elif id_peticion is not None:
            _error(id_peticion, -32601, "Metodo no encontrado")
