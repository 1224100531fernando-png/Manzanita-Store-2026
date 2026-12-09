import os

import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))


def conectar_bd():
    return psycopg.connect(
        host=os.environ["DB_HOST"],
        port=os.environ["DB_PORT"],
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        connect_timeout=5,
        row_factory=dict_row
    )


def obtener_productos():
    with conectar_bd() as conexion:
        with conexion.cursor() as cursor:
            cursor.execute("""
                SELECT
                    id, codigo, nombre, categoria, marca,
                    costo, precio, stock, minimo, proveedor,
                    descripcion, imagen, activo, version
                FROM productos
                ORDER BY nombre
            """)

            productos = cursor.fetchall()

            for producto in productos:
                for campo in ("costo", "precio"):
                    if producto[campo] is not None:
                        producto[campo] = float(producto[campo])

            return productos


def insertar_producto(producto):
    campos = (
        "id", "codigo", "nombre", "categoria", "marca",
        "costo", "precio", "stock", "minimo", "proveedor",
        "descripcion", "imagen", "activo"
    )

    valores = [producto.get(campo) for campo in campos]

    with conectar_bd() as conexion:
        with conexion.cursor() as cursor:
            cursor.execute("""
                INSERT INTO productos (
                    id, codigo, nombre, categoria, marca,
                    costo, precio, stock, minimo, proveedor,
                    descripcion, imagen, activo
                )
                VALUES (
                    %s, %s, %s, %s, %s,
                    %s, %s, %s, %s, %s,
                    %s, %s, %s
                )
            """, valores)


def actualizar_producto(producto):
    with conectar_bd() as conexion:
        with conexion.cursor() as cursor:
            cursor.execute("""
                UPDATE productos
                SET nombre = %s, categoria = %s, marca = %s,
                    proveedor = %s, descripcion = %s, costo = %s,
                    precio = %s, stock = %s, minimo = %s,
                    activo = %s, version = version + 1
                WHERE id = %s AND version = %s
            """, (
                producto["nombre"],
                producto["categoria"],
                producto["marca"],
                producto["proveedor"],
                producto["descripcion"],
                producto["costo"],
                producto["precio"],
                producto["stock"],
                producto["minimo"],
                producto["activo"],
                producto["id"],
                producto["version"]
            ))

            if cursor.rowcount != 1:
                raise ValueError(
                    "El producto fue modificado por otro usuario."
                )
