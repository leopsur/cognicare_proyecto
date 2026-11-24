"""MCP de base de datos para CogniCare AI.

Expone herramientas de solo lectura sobre la PostgreSQL del docker-compose.
Las consultas se ejecutan dentro del contenedor `db` con psql, por lo que no
necesita drivers de Python ni credenciales escritas en este archivo.
"""

import os
import subprocess

from mcp_base import servir

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def psql(sql):
    comando = [
        "docker", "compose", "exec", "-T", "db", "psql",
        "-U", "cognicare", "-d", "cognicare_citas",
        "-At", "-F", " | ", "-c", sql,
    ]
    resultado = subprocess.run(
        comando, cwd=RAIZ, capture_output=True, text=True, timeout=40
    )
    if resultado.returncode != 0:
        raise RuntimeError((resultado.stderr or resultado.stdout).strip())
    return resultado.stdout.strip() or "(sin resultados)"


def listar_especialidades(_):
    return psql("SELECT id_especialidad, nombre FROM especialidades ORDER BY nombre;")


def listar_medicos(_):
    return psql(
        "SELECT m.id_medico, m.nombre_completo, e.nombre AS especialidad "
        "FROM medicos m LEFT JOIN especialidades e "
        "ON m.id_especialidad = e.id_especialidad ORDER BY m.nombre_completo;"
    )


def listar_usuarios(_):
    return psql(
        "SELECT id_usuario, nombre_completo, correo, telefono, fecha_nacimiento "
        "FROM usuarios ORDER BY id_usuario LIMIT 25;"
    )


def resumen_citas(_):
    return psql(
        "SELECT estado, COUNT(*) AS total FROM citas GROUP BY estado ORDER BY estado;"
    )


def consulta_select(args):
    sql = (args.get("sql") or "").strip()
    if not sql:
        raise ValueError("Debes indicar una consulta SQL en 'sql'")
    if not sql.lower().startswith(("select", "with")):
        raise ValueError("Solo se permiten consultas SELECT/WITH (este MCP es de solo lectura)")
    if ";" in sql[:-1]:
        raise ValueError("No se permiten multiples sentencias separadas por ';'")
    return psql(sql)


HERRAMIENTAS = {
    "listar_especialidades": {
        "description": "Lista las especialidades medicas de la base de datos de CogniCare.",
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False},
        "handler": listar_especialidades,
    },
    "listar_medicos": {
        "description": "Lista medicos con su especialidad (union de medicos y especialidades).",
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False},
        "handler": listar_medicos,
    },
    "listar_usuarios": {
        "description": "Lista pacientes registrados sin exponer contrasenas (maximo 25).",
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False},
        "handler": listar_usuarios,
    },
    "resumen_citas": {
        "description": "Cuenta las citas agrupadas por estado (pendiente, confirmada, etc.).",
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False},
        "handler": resumen_citas,
    },
    "consulta_select": {
        "description": "Ejecuta una consulta SELECT/WITH de solo lectura sobre la BD.",
        "inputSchema": {
            "type": "object",
            "properties": {"sql": {"type": "string", "description": "Consulta SELECT o WITH"}},
            "required": ["sql"],
            "additionalProperties": False,
        },
        "handler": consulta_select,
    },
}

servir("cognicare-db", "1.0.0", HERRAMIENTAS)
