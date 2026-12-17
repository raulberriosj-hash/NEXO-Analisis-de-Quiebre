"""Genera NEXO-AI-Cierre-Cliente.html: el prototipo en un solo archivo.

Incrusta en index.html los estilos, los scripts, el logo y el favicon, para
abrirlo con doble clic (sin servidor) o enviarlo como adjunto.
Uso, desde la carpeta del proyecto:  python3 tools/standalone.py
"""
import base64
import pathlib
import re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'NEXO-AI-Cierre-Cliente.html'


def leer(ruta):
    return (RAIZ / ruta).read_text(encoding='utf-8')


def data_uri(ruta, mime):
    datos = base64.b64encode((RAIZ / ruta).read_bytes()).decode('ascii')
    return f'data:{mime};base64,{datos}'


html = leer('index.html')

# Hojas de estilo -> <style>
def estilo(m):
    return f'<style>\n{leer(m.group(1))}\n</style>'
html = re.sub(r'<link rel="stylesheet" href="([^"?]+)[^"]*">', estilo, html)

# Scripts -> <script> en línea
def script(m):
    codigo = leer(m.group(1))
    assert '</script' not in codigo.lower(), m.group(1)
    return f'<script>\n{codigo}\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', script, html)

# Imágenes -> data URI
html = html.replace('href="assets/img/favicon.svg"', f'href="{data_uri("assets/img/favicon.svg", "image/svg+xml")}"')
html = html.replace('src="assets/img/logo-inelcom.png"', f'src="{data_uri("assets/img/logo-inelcom.png", "image/png")}"')

restos = re.findall(r'(?:href|src)="(?!#|data:|https?:)[^"]+"', html)
assert not restos, f'Quedan referencias a archivos: {restos}'

SALIDA.write_text(html, encoding='utf-8')
print(f'Listo: {SALIDA.name} ({SALIDA.stat().st_size // 1024} KB)')
