# NEXO IA · Cierre Cliente (prototipo)

Prototipo navegable de los módulos de inteligencia artificial para la etapa **Cierre Cliente** de NEXO B2B. Reutiliza el sidebar y el estilo de NEXO (igual que Agenda de red) y el **Inelcom Design System** (`inelcom-design-system/tokens.css`).

HTML, CSS y JavaScript sin dependencias ni build. Todos los datos son **ficticios** (`js/data.js`).

## Cómo verlo

- **Sin servidor:** abre `NEXO-AI-Cierre-Cliente.html` con doble clic. Es el prototipo completo en un solo archivo (estilos, scripts, datos y logo incluidos), así que también se puede enviar como adjunto.
- **Desde la carpeta:** `index.html` también abre con doble clic, siempre que esté junto a las carpetas `css/`, `js/`, `assets/` e `inelcom-design-system/`.
- **GitHub Pages:** funciona tal cual (la navegación usa `#/…`).

La tipografía Inter se carga desde Google Fonts; sin internet se usa la fuente sans-serif del sistema.

### Después de editar

El archivo único se genera a partir de los fuentes. Tras cambiar `index.html`, `css/` o `js/`, vuelve a generarlo:

```bash
python3 tools/standalone.py
```

## Módulos

El rol se elige en el perfil del sidebar (Jefe de proyecto / Supervisor) y cambia la pantalla de inicio y los datos de Continuidad. Por ahora las tres pantallas se ven con ambos perfiles; la columna Perfil indica para quién está pensada cada una.

| Módulo | Ruta | Perfil | Págs. del PDF |
|---|---|---|---|
| Copiloto JP (inicio del JP: resumen del día, cartera, para hoy, novedades en tu cartera y copiloto a la derecha, expandible) + asistente de escalamiento | `#/copiloto` | JP | 10, 11, 12 |
| Copiloto Supervisor (inicio del supervisor: avance de los JP, proyectos detenidos según SLA de ejemplo, mensaje sugerido por JP y copiloto a la derecha) | `#/equipo` | Supervisor | Nuevo requerimiento |
| Auditor IA | `#/auditor` | Supervisor | 13 |
| Continuidad (tablero) | `#/continuidad` | Ambos | 8 |
| Vista de proyecto: Resumen IA · Auditoría · Tareas · Documentos · Notas · PEP / OC · Histórico | `#/proyecto/CHI-02481/resumen` | Ambos | 1, 2, 5–7 |

## Casos de ejemplo

| Proyecto | Caso |
|---|---|
| CHI-02481 | Inconsistente: TIGO generó el acta, el JP no continuó (caso principal). Recorre las págs. 1, 2 y 5–7: OC con diferencia de $70.000, CF con corrección parcial, correo sin respuesta, tarea de firmas faltante y nota desactualizada |
| CHI-02484 · CHI-00412 | Inconsistente: TIGO resolvió (OC / CF) y el quiebre no se actualizó |
| CHI-02488 | Inconsistente al revés: el JP se asigna algo que ya tiene TIGO |
| CHI-02485 · CHI-00324 | Gestión incompleta: responsable correcto, plazo vencido |
| CHI-02483 | Revisión manual: falta información |
| CHI-02487 · CHI-00231… | Oportunidad de cierre |
| CHI-02482 · CHI-00511… | Consistente |
| CHI-00211 | Documento OC con diferencia de $70.000 vs. PEP |

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Sidebar de NEXO, encabezado, panel lateral y sprite de íconos |
| `css/app.css` | Base de NEXO (secciones 1–6) y módulos nuevos (7–12) |
| `js/data.js` | Proyectos, auditorías, documentos y respuestas del copiloto |
| `js/app.js` | Navegación, vistas y eventos |
| `tools/standalone.py` | Genera `NEXO-AI-Cierre-Cliente.html` (un solo archivo) |
| `NEXO-AI-Cierre-Cliente.html` | Archivo generado: no editarlo a mano |
