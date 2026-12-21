/* ==========================================================================
   NEXO IA · Datos de ejemplo (ficticios)
   Toda la información es ilustrativa: proyectos, personas, montos y fechas.
   Cada módulo (Auditor IA, Copiloto, Continuidad, vista de proyecto) lee de
   aquí, así los mismos proyectos cuentan la misma historia en todas partes.
   ========================================================================== */

/* Fecha y hora del último análisis de NEXO IA */
const ANALISIS = { fecha: 'Hoy', hora: '09:40' };

/* Perfiles simulados (selector de rol en el sidebar) */
const PERFILES = {
  jp:         { nombre: 'Camila Rojas', rol: 'Jefe de proyecto', inicio: 'copiloto' },
  supervisor: { nombre: 'Rodrigo Vera', rol: 'Supervisor',       inicio: 'equipo' },
};
const JP_ACTUAL = 'Camila Rojas';
const JPS = ['Camila Rojas', 'Diego Muñoz', 'Valentina Soto', 'Matías Fuentes'];

/* Indicadores de la PPT (cartera completa; la tabla es una muestra) */
const KPI_AUDITOR = { auditados: 165, consistentes: 137, inconsistencias: 20, revision: 8 };
const KPI_CARTERA_JP = { cartera: 42, acciones: 12, cierres: 4 };

/* Resultados posibles de la auditoría (orden = prioridad de revisión) */
const RESULTADOS = {
  inconsistente: { label: 'Inconsistente',      tono: 'error',   icono: 'i-circle-x',       orden: 0 },
  incompleta:    { label: 'Gestión incompleta', tono: 'warning', icono: 'i-alert-triangle', orden: 1 },
  revisar:       { label: 'Revisión manual',    tono: 'info',    icono: 'i-search',         orden: 2 },
  oportunidad:   { label: 'Oportunidad de cierre', tono: 'brand', icono: 'i-flag',          orden: 3 },
  consistente:   { label: 'Consistente',        tono: 'success', icono: 'i-circle-check',   orden: 4 },
};

/* Responsables: TIGO (cliente), Inelcom (interno) y otros estados */
const RESPONSABLES = {
  TIGO:        { label: 'TIGO',          tono: 'tigo' },
  Inelcom:     { label: 'Inelcom',       tono: 'inelcom' },
  Compartida:  { label: 'Compartida',    tono: 'compartida' },
  Determinar:  { label: 'Por determinar', tono: 'neutral' },
  Finalizado:  { label: 'Finalizado',    tono: 'finalizado' },
};

/* Fuentes de información que lee NEXO IA */
const FUENTES = [
  { id: 'git',       nombre: 'GIT',       detalle: 'Tareas, notas y adjuntos', estado: 'ok' },
  { id: 'nexo',      nombre: 'NEXO',      detalle: 'Quiebre y estado del proyecto', estado: 'ok' },
  { id: 'vigia',     nombre: 'VIGIA',     detalle: 'Sujeto a disponibilidad de información', estado: 'parcial' },
  { id: 'historico', nombre: 'Histórico', detalle: 'Proyectos y casos validados', estado: 'ok' },
];

/* --------------------------------------------------------------------------
   Análisis documental reutilizable
   -------------------------------------------------------------------------- */
const DOC_OC_OK = {
  estado: 'ok', resultado: 'Consistente',
  ref: 'Datos PEP', analizado: 'Orden de compra',
  filas: [
    ['Proveedor', 'Proveedor A', 'Proveedor A'],
    ['PEP', 'PEP-00124', 'PEP-00124'],
    ['Monto neto', '$850.000', '$850.000'],
    ['Moneda', 'CLP', 'CLP'],
    ['Cantidad', '1', '1'],
  ],
  analisis: 'La orden de compra coincide con los Datos PEP en todos los campos validados.',
  accion: 'Sin acciones pendientes en este documento.',
};
const DOC_CF_NA = { estado: 'na', motivo: 'El flujo de facturación está finalizado: no hay versiones nuevas del concepto facturable para comparar.' };
const DOC_CORREO_NA = { estado: 'na', motivo: 'No hay correos de escalamiento registrados en GIT para este proyecto.' };

/* --------------------------------------------------------------------------
   Proyectos en Cierre Cliente
   -------------------------------------------------------------------------- */
const PROYECTOS = [
  /* ---- Caso principal: TIGO ya resolvió, la pelota la tiene Inelcom ---- */
  {
    id: 'CHI-02481', jp: 'Camila Rojas', cliente: 'Retail Austral SpA',
    servicio: 'Implementación servicio de conectividad', flujo: 'Proveedores',
    implementacion: 100, diasCC: 82, tareasAbiertas: 3, documentos: 12,
    reportado: { resp: 'TIGO', quiebre: 'Solicitar acta proveedor' },
    detectado: { resp: 'Inelcom', quiebre: 'Gestionar firmas' },
    resultado: 'inconsistente', motivo: 'Acta generada sin gestión posterior',
    resumen: 'El proyecto está completamente implementado. Mantiene pendiente la gestión de firmas del acta de pago a proveedor, que TIGO generó el 12/12, y una corrección del concepto facturable solicitada al AM. El monitoreo está aprobado.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Corrección CF pendiente', resp: 'TIGO' },
      { flujo: 'Proveedores', situacion: 'Gestionar firmas del acta', resp: 'Inelcom' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Tarea obligatoria', detalle: 'Solicitud de acta correctamente generada.', evidencia: 'Tarea #48120 · 05/12' },
      { estado: 'cumple', titulo: 'Script de solicitud', detalle: 'Contenido consistente con el proveedor.', evidencia: 'Nota JP · 05/12' },
      { estado: 'cumple', titulo: 'Documentación TIGO', detalle: 'Acta generada y disponible en GIT.', evidencia: 'Acta_Pago_Proveedor.pdf · 12/12' },
      { estado: 'pendiente', titulo: 'Gestión de firmas', detalle: 'No se identifica un acta firmada vigente.', evidencia: 'Sin documento' },
      { estado: 'inconsistente', titulo: 'Responsabilidad reportada', detalle: 'La siguiente actividad corresponde al JP, no a TIGO.', evidencia: 'Quiebre NEXO · 16/12' },
    ],
    diagnostico: 'TIGO completó su actividad: generó el acta solicitada el 12/12. No hay evidencia de que el JP haya continuado la gestión, y el quiebre sigue indicando que la responsabilidad es de TIGO.',
    accion: 'Gestionar las firmas del acta y continuar el proceso HEM.',
    quiebreSugerido: 'Acta de pago proveedor generada por TIGO el 12/12. Pendiente gestión de firmas por parte de Inelcom para continuar el proceso de pago.',
    reglas: ['PRV-01 · Acta generada sin tarea posterior', 'PRV-03 · Script de solicitud de acta'],
    cambios: [
      { fecha: '16 dic', autor: 'JP', texto: 'Nota: "Pendiente generación de acta por TIGO".', fuente: 'GIT' },
      { fecha: '12 dic', autor: 'TIGO', texto: 'Acta generada. Documento disponible en adjuntos.', fuente: 'GIT' },
      { fecha: '05 dic', autor: 'JP', texto: 'Solicitud de generación de acta de pago a proveedor.', fuente: 'GIT' },
      { fecha: '03 dic', autor: 'JP', texto: 'Quiebre actualizado a "Solicitar acta proveedor".', fuente: 'NEXO' },
    ],
    /* Pestañas Tareas, Notas e Histórico (pág. 1). En el resto de los
       proyectos se arman en app.js a partir de flujos, cambios y validaciones. */
    tareas: [
      { n: '48177', titulo: 'Corrección del concepto facturable', flujo: 'Facturación', resp: 'TIGO', creada: '10/12', estado: 'abierta', dias: 7 },
      { n: '48181', titulo: 'Seguimiento de corrección CF con el AM', flujo: 'Facturación', resp: 'Inelcom', creada: '10/12', estado: 'abierta', dias: 7 },
      { n: '48195', titulo: 'Entrega de documentación final al cliente', flujo: 'Cierre', resp: 'Inelcom', creada: '13/12', estado: 'abierta', dias: 4 },
      { n: '48120', titulo: 'Generación de acta de pago a proveedor', flujo: 'Proveedores', resp: 'TIGO', creada: '05/12', estado: 'cerrada', cierre: '12/12' },
      { n: '47902', titulo: 'Paso a monitoreo', flujo: 'Monitoreo', resp: 'TIGO', creada: '21/11', estado: 'cerrada', cierre: '28/11' },
    ],
    tareaFaltante: { titulo: 'Gestión de firmas del acta', detalle: 'TIGO cerró la generación del acta el 12/12 y no hay una tarea posterior para gestionar las firmas.' },
    notas: [
      { fecha: '16 dic', autor: 'JP', texto: 'Pendiente generación de acta por TIGO.', alerta: 'Desactualizada: TIGO generó el acta el 12/12 (Acta_Pago_Proveedor.pdf).' },
      { fecha: '10 dic', autor: 'JP', texto: 'Se solicita al AM corregir el cobro duplicado del CF. Correo enviado.' },
      { fecha: '05 dic', autor: 'JP', texto: 'Se envía script de solicitud de acta al proveedor.' },
      { fecha: '28 nov', autor: 'TIGO', texto: 'Monitoreo aprobado. Se cierra la tarea #47902.' },
    ],
    quiebres: [
      { desde: '03/12', hasta: null, quiebre: 'Solicitar acta proveedor', resp: 'TIGO' },
      { desde: '21/11', hasta: '03/12', quiebre: 'Validar monitoreo', resp: 'TIGO' },
      { desde: '12/11', hasta: '21/11', quiebre: 'Enviar a monitoreo', resp: 'Inelcom' },
    ],
    docs: {
      oc: {
        estado: 'alerta', resultado: 'Inconsistencia',
        ref: 'Datos PEP', analizado: 'Orden de compra', archivo: 'OC_4500087.pdf · 04/12',
        filas: [
          ['Proveedor', 'Proveedor A', 'Proveedor A'],
          ['PEP', 'PEP-00124', 'PEP-00124'],
          ['Monto neto', '$850.000', '$780.000', 'monto', '−$70.000'],
          ['Moneda', 'CLP', 'CLP'],
          ['Cantidad', '1', '1'],
        ],
        analisis: 'Se identifica una diferencia de $70.000 en el monto neto de la orden de compra.',
        accion: 'Solicitar corrección de OC o validar diferencia autorizada.',
      },
      cf: {
        estado: 'alerta', resultado: 'Corrección parcial',
        ref: 'CF2 anterior', analizado: 'CF3 nuevo',
        filas: [
          ['Instalación', '$800.000', '$650.000', 'corregido'],
          ['Cobro duplicado', '$120.000', '$120.000', 'pendiente'],
          ['Servicio', 'Conectividad', 'Conectividad'],
        ],
        analisis: 'Hay una nueva versión del CF, pero una de las correcciones solicitadas sigue pendiente: el cobro duplicado de $120.000 se mantiene.',
        accion: 'Mantener el quiebre de facturación y reiterar al AM la corrección del cobro duplicado.',
      },
      correo: {
        estado: 'alerta', resultado: 'Respuesta pendiente',
        ref: 'Requisito', analizado: 'Correo analizado',
        filas: [
          ['Proyecto', 'CHI-02481', 'CHI-02481'],
          ['Destinatario', 'AM responsable', 'AM responsable'],
          ['Motivo', 'Corrección CF', 'Corrección CF'],
          ['Respuesta', 'Resolución', 'Sin respuesta', 'sinRespuesta'],
        ],
        analisis: 'El correo acredita el escalamiento, pero no se identifica una respuesta que resuelva la solicitud.',
        accion: 'Mantener el seguimiento y reiterar la solicitud según el plazo establecido.',
      },
    },
    kanban: { col: 'habilitado', accion: 'Gestionar firmas', motivo: 'Acta generada por TIGO', facturable: true },
  },

  /* ---- Consistente: TIGO tiene la HEM y el JP hace seguimiento ---- */
  {
    id: 'CHI-02482', jp: 'Diego Muñoz', cliente: 'Clínica Los Robles',
    servicio: 'Enlace dedicado de datos', flujo: 'Proveedores',
    implementacion: 100, diasCC: 41, tareasAbiertas: 1, documentos: 9,
    reportado: { resp: 'TIGO', quiebre: 'HEM en proceso' },
    detectado: { resp: 'TIGO', quiebre: 'HEM en proceso' },
    resultado: 'consistente', motivo: 'Gestión acreditada',
    resumen: 'Proyecto implementado con acta firmada. La HEM está en proceso en TIGO y el JP registra seguimiento semanal. Facturación y monitoreo finalizados.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'HEM en proceso', resp: 'TIGO' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Acta firmada', detalle: 'Acta firmada por ambas partes.', evidencia: 'Acta_Firmada.pdf · 28/11' },
      { estado: 'cumple', titulo: 'Tarea HEM', detalle: 'Tarea abierta y asignada a TIGO.', evidencia: 'Tarea #47811 · 02/12' },
      { estado: 'cumple', titulo: 'Seguimiento del JP', detalle: 'Último seguimiento hace 3 días, dentro del plazo.', evidencia: 'Nota JP · 14/12' },
      { estado: 'cumple', titulo: 'Responsabilidad reportada', detalle: 'Coincide con la tarea vigente.', evidencia: 'Quiebre NEXO · 02/12' },
    ],
    diagnostico: 'La responsabilidad reportada es correcta: la HEM está en manos de TIGO y el JP mantiene un seguimiento vigente.',
    accion: 'Mantener el seguimiento semanal de la HEM.',
    quiebreSugerido: null,
    reglas: ['PRV-01 · HEM sin tarea'],
    cambios: [
      { fecha: '14 dic', autor: 'JP', texto: 'Seguimiento a TIGO por estado de la HEM.', fuente: 'GIT' },
      { fecha: '02 dic', autor: 'TIGO', texto: 'Tarea HEM creada.', fuente: 'GIT' },
      { fecha: '28 nov', autor: 'JP', texto: 'Acta firmada adjunta.', fuente: 'GIT' },
    ],
    docs: {
      oc: DOC_OC_OK, cf: DOC_CF_NA,
      correo: {
        estado: 'ok', resultado: 'Resuelto',
        ref: 'Requisito', analizado: 'Correo analizado',
        filas: [
          ['Proyecto', 'CHI-02482', 'CHI-02482'],
          ['Destinatario', 'Responsable HEM', 'Responsable HEM'],
          ['Motivo', 'Seguimiento HEM', 'Seguimiento HEM'],
          ['Respuesta', 'Fecha compromiso', 'Compromiso 20/12'],
        ],
        analisis: 'TIGO respondió con una fecha compromiso para la HEM.',
        accion: 'Sin acciones pendientes en este documento.',
      },
    },
    kanban: { col: 'espera', accion: 'HEM en proceso', motivo: 'Tarea abierta en TIGO' },
  },

  /* ---- Revisión manual: falta información para decidir ---- */
  {
    id: 'CHI-02483', jp: 'Valentina Soto', cliente: 'Constructora Pacífico',
    servicio: 'Internet dedicado', flujo: 'Proveedores',
    implementacion: 100, diasCC: 57, tareasAbiertas: 0, documentos: 6,
    reportado: { resp: 'TIGO', quiebre: 'HEM en proceso' },
    detectado: { resp: 'Determinar', quiebre: 'Por determinar' },
    resultado: 'revisar', motivo: 'Sin tarea vigente',
    resumen: 'Proyecto implementado. El quiebre indica HEM en proceso, pero no existe una tarea HEM vigente en GIT y la última nota tiene 19 días. NEXO IA no tiene evidencia suficiente para determinar el responsable.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Sin tarea vigente', resp: 'Determinar' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Acta firmada', detalle: 'Acta firmada disponible.', evidencia: 'Acta_Firmada.pdf · 10/11' },
      { estado: 'inconsistente', titulo: 'Tarea HEM', detalle: 'No se encuentra una tarea HEM abierta ni cerrada.', evidencia: 'Sin tarea' },
      { estado: 'pendiente', titulo: 'Seguimiento del JP', detalle: 'Última nota hace 19 días.', evidencia: 'Nota JP · 28/11' },
      { estado: 'pendiente', titulo: 'Responsabilidad reportada', detalle: 'No es posible confirmarla con la información disponible.', evidencia: 'Quiebre NEXO · 20/11' },
    ],
    diagnostico: 'Información insuficiente. El quiebre dice que TIGO tiene la HEM, pero no hay tarea que lo respalde. Se requiere revisión del supervisor.',
    tituloAccion: 'Confirmar estado de la HEM',
    accion: 'Solicitar al JP que confirme el estado de la HEM y cree la tarea correspondiente.',
    quiebreSugerido: null,
    reglas: ['PRV-01 · HEM sin tarea'],
    cambios: [
      { fecha: '28 nov', autor: 'JP', texto: 'Nota: "Se envía acta firmada para HEM".', fuente: 'GIT' },
      { fecha: '20 nov', autor: 'JP', texto: 'Quiebre actualizado a "HEM en proceso".', fuente: 'NEXO' },
      { fecha: '10 nov', autor: 'JP', texto: 'Acta firmada adjunta.', fuente: 'GIT' },
    ],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: null,
  },

  /* ---- Inconsistente: OC corregida y validada, el JP no avanzó ---- */
  {
    id: 'CHI-02484', jp: 'Camila Rojas', cliente: 'Agrícola Valle Central',
    servicio: 'Conectividad multisitio', flujo: 'Proveedores',
    implementacion: 100, diasCC: 64, tareasAbiertas: 2, documentos: 10,
    reportado: { resp: 'TIGO', quiebre: 'OC pendiente' },
    detectado: { resp: 'Inelcom', quiebre: 'Generar acta' },
    resultado: 'inconsistente', motivo: 'Nueva OC validada',
    resumen: 'TIGO cargó una nueva orden de compra el 13/12 y coincide con los Datos PEP. El quiebre sigue en "OC pendiente": el siguiente paso, generar el acta, corresponde a Inelcom.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Generar acta con nueva OC', resp: 'Inelcom' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Nueva OC', detalle: 'TIGO cargó la OC corregida.', evidencia: 'OC_4500123.pdf · 13/12' },
      { estado: 'cumple', titulo: 'OC vs. PEP', detalle: 'La OC coincide con los Datos PEP.', evidencia: 'Datos PEP · 13/12' },
      { estado: 'pendiente', titulo: 'Solicitud de acta', detalle: 'No hay tarea de acta posterior a la nueva OC.', evidencia: 'Sin tarea' },
      { estado: 'inconsistente', titulo: 'Responsabilidad reportada', detalle: 'La OC ya no está pendiente en TIGO.', evidencia: 'Quiebre NEXO · 06/12' },
    ],
    diagnostico: 'La OC corregida ya está disponible y es consistente con PEP. La actividad pendiente es de Inelcom: solicitar el acta.',
    accion: 'Solicitar a TIGO la generación del acta con la nueva OC.',
    quiebreSugerido: 'OC corregida cargada por TIGO el 13/12 y validada contra PEP. Pendiente solicitud de acta por parte de Inelcom.',
    reglas: ['PRV-02 · OC vs. PEP'],
    cambios: [
      { fecha: '13 dic', autor: 'TIGO', texto: 'Nueva OC cargada en adjuntos.', fuente: 'GIT' },
      { fecha: '06 dic', autor: 'JP', texto: 'Quiebre actualizado a "OC pendiente".', fuente: 'NEXO' },
      { fecha: '05 dic', autor: 'JP', texto: 'Solicitud de corrección de OC por monto.', fuente: 'GIT' },
    ],
    docs: {
      oc: Object.assign({}, DOC_OC_OK, { analisis: 'La nueva OC (13/12) coincide con los Datos PEP en todos los campos. La diferencia de monto de la versión anterior fue corregida.', accion: 'Solicitar a TIGO la generación del acta.' }),
      cf: DOC_CF_NA, correo: DOC_CORREO_NA,
    },
    kanban: { col: 'habilitado', accion: 'Solicitar acta', motivo: 'Nueva OC validada', facturable: true },
  },

  /* ---- Gestión incompleta: responsable correcto, pero con plazo vencido ---- */
  {
    id: 'CHI-02485', jp: 'Matías Fuentes', cliente: 'Transportes del Norte',
    servicio: 'Enlace MPLS', flujo: 'Monitoreo',
    implementacion: 100, diasCC: 38, tareasAbiertas: 1, documentos: 8,
    reportado: { resp: 'Inelcom', quiebre: 'Enviar a monitoreo' },
    detectado: { resp: 'Inelcom', quiebre: 'Enviar a monitoreo' },
    resultado: 'incompleta', motivo: 'Plazo vencido',
    resumen: 'El acta de recepción está cargada desde el 09/12, pero no existe la tarea de monitoreo. El responsable reportado es correcto, aunque el plazo para enviar a monitoreo venció hace 2 días.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Enviar a monitoreo', resp: 'Inelcom' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Acta de recepción', detalle: 'Acta cargada en GIT.', evidencia: 'Acta_Recepcion.pdf · 09/12' },
      { estado: 'inconsistente', titulo: 'Tarea de monitoreo', detalle: 'No existe tarea de monitoreo; plazo vencido hace 2 días.', evidencia: 'Sin tarea' },
      { estado: 'cumple', titulo: 'Responsabilidad reportada', detalle: 'Inelcom es el responsable correcto.', evidencia: 'Quiebre NEXO · 09/12' },
    ],
    diagnostico: 'El quiebre es correcto, pero la gestión está incompleta: falta crear la tarea de monitoreo y el plazo ya venció.',
    accion: 'Crear la tarea de monitoreo hoy.',
    quiebreSugerido: null,
    reglas: ['MON-01 · Plazo de monitoreo'],
    cambios: [
      { fecha: '09 dic', autor: 'JP', texto: 'Acta de recepción adjunta.', fuente: 'GIT' },
      { fecha: '09 dic', autor: 'JP', texto: 'Quiebre actualizado a "Enviar a monitoreo".', fuente: 'NEXO' },
    ],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'habilitado', accion: 'Enviar a monitoreo', motivo: 'Plazo vencido hace 2 días' },
  },

  /* ---- Consistente: CF corregido a medias, sigue en TIGO/AM ---- */
  {
    id: 'CHI-02486', jp: 'Diego Muñoz', cliente: 'Universidad del Sur',
    servicio: 'Red WiFi campus', flujo: 'Facturación',
    implementacion: 100, diasCC: 29, tareasAbiertas: 1, documentos: 7,
    reportado: { resp: 'TIGO', quiebre: 'Modificar CF' },
    detectado: { resp: 'TIGO', quiebre: 'Modificar CF' },
    resultado: 'consistente', motivo: 'Corrección parcial',
    resumen: 'El AM envió una nueva versión del CF, pero la corrección es parcial. La responsabilidad sigue en TIGO y el JP ya reiteró la solicitud.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Corrección parcial del CF', resp: 'TIGO' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Solicitud de corrección', detalle: 'Solicitud registrada al AM.', evidencia: 'Correo · 04/12' },
      { estado: 'pendiente', titulo: 'CF corregido', detalle: 'La nueva versión mantiene un cobro duplicado.', evidencia: 'CF3.pdf · 15/12' },
      { estado: 'cumple', titulo: 'Seguimiento del JP', detalle: 'El JP reiteró la solicitud el 16/12.', evidencia: 'Nota JP · 16/12' },
      { estado: 'cumple', titulo: 'Responsabilidad reportada', detalle: 'La corrección pendiente es del AM.', evidencia: 'Quiebre NEXO · 04/12' },
    ],
    diagnostico: 'La responsabilidad reportada es correcta: la corrección pendiente es del AM y el JP mantiene el seguimiento.',
    accion: 'Esperar la nueva versión del CF.',
    quiebreSugerido: null,
    reglas: ['FAC-01 · CF corregido'],
    cambios: [
      { fecha: '16 dic', autor: 'JP', texto: 'Reitera corrección del cobro duplicado.', fuente: 'GIT' },
      { fecha: '15 dic', autor: 'AM', texto: 'Nueva versión del CF (CF3).', fuente: 'GIT' },
      { fecha: '04 dic', autor: 'JP', texto: 'Solicitud de corrección del CF.', fuente: 'GIT' },
    ],
    docs: {
      oc: DOC_OC_OK,
      cf: {
        estado: 'alerta', resultado: 'Corrección parcial',
        ref: 'CF2 anterior', analizado: 'CF3 nuevo',
        filas: [
          ['Instalación', '$540.000', '$410.000', 'corregido'],
          ['Cobro duplicado', '$95.000', '$95.000', 'pendiente'],
          ['Servicio', 'WiFi campus', 'WiFi campus'],
        ],
        analisis: 'La instalación fue corregida, pero el cobro duplicado de $95.000 se mantiene.',
        accion: 'Mantener el quiebre y reiterar la corrección del cobro duplicado.',
      },
      correo: DOC_CORREO_NA,
    },
    kanban: { col: 'espera', accion: 'Modificar CF', motivo: 'Corrección parcial del AM' },
  },

  /* ---- Oportunidad de cierre: sin bloqueos, el JP no lo ha cerrado ---- */
  {
    id: 'CHI-02487', jp: 'Valentina Soto', cliente: 'Hotel Bahía Azul',
    servicio: 'Internet y telefonía IP', flujo: 'Cierre',
    implementacion: 100, diasCC: 23, tareasAbiertas: 0, documentos: 14,
    reportado: { resp: 'TIGO', quiebre: 'Cierre cliente' },
    detectado: { resp: 'Inelcom', quiebre: 'Por validar cierre' },
    resultado: 'oportunidad', motivo: 'Sin bloqueos',
    resumen: 'Los tres flujos están finalizados y no hay tareas abiertas. El proyecto cumple las condiciones para gestionar el término.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Flujos finalizados', detalle: 'Facturación, proveedores y monitoreo finalizados.', evidencia: '3 tareas cerradas' },
      { estado: 'cumple', titulo: 'Documentación completa', detalle: 'Acta, HEM y CF disponibles.', evidencia: '14 documentos' },
      { estado: 'cumple', titulo: 'Tareas abiertas', detalle: 'No hay tareas abiertas.', evidencia: 'GIT · 17/12' },
      { estado: 'inconsistente', titulo: 'Responsabilidad reportada', detalle: 'TIGO no tiene actividades pendientes.', evidencia: 'Quiebre NEXO · 01/12' },
    ],
    diagnostico: 'No se identifican actividades bloqueantes. El proyecto es una oportunidad de cierre y depende solo de la gestión del JP.',
    accion: 'Gestionar el término del proyecto en NEXO.',
    quiebreSugerido: 'Flujos de facturación, proveedores y monitoreo finalizados. Proyecto en gestión de término por parte de Inelcom.',
    reglas: ['CIE-01 · Condiciones de cierre'],
    cambios: [
      { fecha: '11 dic', autor: 'TIGO', texto: 'Monitoreo aprobado.', fuente: 'GIT' },
      { fecha: '05 dic', autor: 'TIGO', texto: 'HEM liberada.', fuente: 'GIT' },
      { fecha: '01 dic', autor: 'JP', texto: 'Quiebre actualizado a "Cierre cliente".', fuente: 'NEXO' },
    ],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'cierre', accion: 'Gestionar término', motivo: 'Sin bloqueos detectados' },
  },

  /* ---- Inconsistente al revés: el JP se asigna algo que ya tiene TIGO ---- */
  {
    id: 'CHI-02488', jp: 'Matías Fuentes', cliente: 'Laboratorio Andino',
    servicio: 'Enlace de respaldo', flujo: 'Proveedores',
    implementacion: 100, diasCC: 47, tareasAbiertas: 1, documentos: 11,
    reportado: { resp: 'Inelcom', quiebre: 'Adjuntar evidencia' },
    detectado: { resp: 'TIGO', quiebre: 'Validar acta firmada' },
    resultado: 'inconsistente', motivo: 'Evidencia ya adjunta',
    resumen: 'El JP adjuntó el acta firmada el 10/12 y TIGO tiene abierta la tarea de validación. El quiebre sigue indicando que Inelcom debe adjuntar evidencia: el tiempo se está imputando a Inelcom sin corresponder.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Validar acta firmada', resp: 'TIGO' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Acta firmada adjunta', detalle: 'Documento cargado por el JP.', evidencia: 'Acta_Firmada.pdf · 10/12' },
      { estado: 'cumple', titulo: 'Tarea de validación', detalle: 'Tarea abierta en TIGO.', evidencia: 'Tarea #48302 · 10/12' },
      { estado: 'inconsistente', titulo: 'Responsabilidad reportada', detalle: 'La actividad pendiente es de TIGO, no de Inelcom.', evidencia: 'Quiebre NEXO · 02/12' },
    ],
    diagnostico: 'La evidencia ya está adjunta y la validación está en TIGO. El quiebre debería reflejar que TIGO tiene la responsabilidad.',
    accion: 'Actualizar el quiebre a "Validar acta firmada" con responsabilidad TIGO.',
    quiebreSugerido: 'Acta firmada adjuntada por Inelcom el 10/12. Pendiente validación por parte de TIGO (tarea #48302).',
    reglas: ['PRV-04 · Acta firmada con tarea de validación'],
    cambios: [
      { fecha: '10 dic', autor: 'TIGO', texto: 'Tarea de validación de acta creada.', fuente: 'GIT' },
      { fecha: '10 dic', autor: 'JP', texto: 'Acta firmada adjunta.', fuente: 'GIT' },
      { fecha: '02 dic', autor: 'JP', texto: 'Quiebre actualizado a "Adjuntar evidencia".', fuente: 'NEXO' },
    ],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'espera', accion: 'Validar acta firmada', motivo: 'Tarea abierta en TIGO' },
  },

  /* ============ Cartera de Camila Rojas (JP del copiloto) ============ */
  {
    id: 'CHI-00211', jp: 'Camila Rojas', cliente: 'Minera Cerro Alto',
    servicio: 'Enlace satelital', flujo: 'Proveedores',
    implementacion: 100, diasCC: 51, tareasAbiertas: 1, documentos: 9,
    reportado: { resp: 'TIGO', quiebre: 'OC pendiente' },
    detectado: { resp: 'TIGO', quiebre: 'OC pendiente' },
    resultado: 'consistente', motivo: 'Corrección de OC solicitada',
    resumen: 'La OC no coincide con los Datos PEP: hay una diferencia de $70.000 en el monto neto. El JP solicitó la corrección hace 6 días y no hay respuesta.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Corrección de OC', resp: 'TIGO' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'inconsistente', titulo: 'OC vs. PEP', detalle: 'Diferencia de $70.000 en el monto neto.', evidencia: 'OC_4500098.pdf · 05/12' },
      { estado: 'cumple', titulo: 'Solicitud de corrección', detalle: 'Correo enviado a TIGO.', evidencia: 'Correo · 11/12' },
      { estado: 'pendiente', titulo: 'Respuesta de TIGO', detalle: '6 días sin respuesta.', evidencia: 'Sin respuesta' },
      { estado: 'cumple', titulo: 'Responsabilidad reportada', detalle: 'La corrección de la OC es de TIGO.', evidencia: 'Quiebre NEXO · 11/12' },
    ],
    diagnostico: 'La responsabilidad reportada es correcta. La OC está en corrección en TIGO; corresponde escalar por el tiempo sin respuesta.',
    accion: 'Solicitar respuesta a TIGO por la corrección de la OC.',
    quiebreSugerido: null,
    reglas: ['PRV-02 · OC vs. PEP'],
    cambios: [
      { fecha: '11 dic', autor: 'JP', texto: 'Solicita corrección de OC por diferencia de monto.', fuente: 'GIT' },
      { fecha: '05 dic', autor: 'TIGO', texto: 'OC cargada.', fuente: 'GIT' },
    ],
    docs: {
      oc: {
        estado: 'alerta', resultado: 'Inconsistencia',
        ref: 'Datos PEP', analizado: 'Orden de compra',
        filas: [
          ['Proveedor', 'Proveedor A', 'Proveedor A'],
          ['PEP', 'PEP-00124', 'PEP-00124'],
          ['Monto neto', '$850.000', '$780.000', 'monto', '−$70.000'],
          ['Moneda', 'CLP', 'CLP'],
          ['Cantidad', '1', '1'],
        ],
        analisis: 'Se identifica una diferencia de $70.000 en el monto neto de la orden de compra respecto de los Datos PEP.',
        accion: 'Solicitar la corrección de la OC o validar que la diferencia esté autorizada.',
      },
      cf: DOC_CF_NA,
      correo: {
        estado: 'alerta', resultado: 'Respuesta pendiente',
        ref: 'Requisito', analizado: 'Correo analizado',
        filas: [
          ['Proyecto', 'CHI-00211', 'CHI-00211'],
          ['Destinatario', 'Contraparte OC TIGO', 'Contraparte OC TIGO'],
          ['Motivo', 'Corrección OC', 'Corrección OC'],
          ['Respuesta', 'Resolución', 'Sin respuesta', 'sinRespuesta'],
        ],
        analisis: 'El correo acredita la solicitud, pero no hay respuesta después de 6 días.',
        accion: 'Reiterar la solicitud a TIGO.',
      },
    },
    kanban: { col: 'espera', accion: 'OC pendiente', motivo: 'Corrección solicitada' },
  },
  {
    id: 'CHI-00216', jp: 'Camila Rojas', cliente: 'Farmacias Central',
    servicio: 'Conectividad sucursales', flujo: 'Proveedores',
    implementacion: 100, diasCC: 70, tareasAbiertas: 1, documentos: 11,
    reportado: { resp: 'TIGO', quiebre: 'HEM en proceso' },
    detectado: { resp: 'TIGO', quiebre: 'HEM en proceso' },
    resultado: 'consistente', motivo: 'HEM abierta hace 9 días',
    resumen: 'Acta firmada y tarea HEM abierta en TIGO. El último seguimiento del JP fue hace 9 días: corresponde escalar.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'HEM en proceso', resp: 'TIGO' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Acta firmada', detalle: 'Disponible en GIT.', evidencia: 'Acta_Firmada.pdf · 25/11' },
      { estado: 'cumple', titulo: 'Tarea HEM', detalle: 'Abierta en TIGO.', evidencia: 'Tarea #47650 · 26/11' },
      { estado: 'pendiente', titulo: 'Seguimiento del JP', detalle: '9 días sin seguimiento.', evidencia: 'Nota JP · 08/12' },
    ],
    diagnostico: 'Responsabilidad correcta. El seguimiento está atrasado según el plazo del flujo.',
    accion: 'Escalar el seguimiento de la HEM.',
    quiebreSugerido: null,
    reglas: ['PRV-01 · HEM sin tarea'],
    cambios: [
      { fecha: '08 dic', autor: 'JP', texto: 'Seguimiento a TIGO por HEM.', fuente: 'GIT' },
      { fecha: '26 nov', autor: 'TIGO', texto: 'Tarea HEM creada.', fuente: 'GIT' },
    ],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'espera', accion: 'HEM en proceso', motivo: 'Tarea abierta en TIGO' },
  },
  {
    id: 'CHI-00324', jp: 'Camila Rojas', cliente: 'Supermercados Lago',
    servicio: 'Enlace dedicado', flujo: 'Monitoreo',
    implementacion: 100, diasCC: 19, tareasAbiertas: 1, documentos: 8,
    reportado: { resp: 'Inelcom', quiebre: 'Enviar a monitoreo' },
    detectado: { resp: 'Inelcom', quiebre: 'Enviar a monitoreo' },
    resultado: 'incompleta', motivo: 'Plazo vence hoy',
    resumen: 'Acta de recepción cargada. No existe la tarea de monitoreo y el plazo para crearla vence hoy.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Enviar a monitoreo', resp: 'Inelcom' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Acta de recepción', detalle: 'Cargada en GIT.', evidencia: 'Acta_Recepcion.pdf · 12/12' },
      { estado: 'pendiente', titulo: 'Tarea de monitoreo', detalle: 'El plazo vence hoy.', evidencia: 'Sin tarea' },
      { estado: 'cumple', titulo: 'Responsabilidad reportada', detalle: 'Inelcom es el responsable correcto.', evidencia: 'Quiebre NEXO · 12/12' },
    ],
    diagnostico: 'Quiebre correcto. Falta crear la tarea de monitoreo antes de que venza el plazo.',
    accion: 'Crear la tarea de monitoreo hoy.',
    quiebreSugerido: null,
    reglas: ['MON-01 · Plazo de monitoreo'],
    cambios: [{ fecha: '12 dic', autor: 'JP', texto: 'Acta de recepción adjunta.', fuente: 'GIT' }],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'habilitado', accion: 'Enviar a monitoreo', motivo: 'Acta disponible · vence hoy' },
  },
  {
    id: 'CHI-00412', jp: 'Camila Rojas', cliente: 'Colegio San Andrés',
    servicio: 'Internet dedicado', flujo: 'Facturación',
    implementacion: 100, diasCC: 33, tareasAbiertas: 1, documentos: 9,
    reportado: { resp: 'TIGO', quiebre: 'Modificar CF' },
    detectado: { resp: 'Inelcom', quiebre: 'Revisar CF' },
    resultado: 'inconsistente', motivo: 'Nueva versión del CF',
    resumen: 'El AM cargó hace 2 horas la versión CF3 con todas las correcciones solicitadas. El siguiente paso, revisar y enviar a facturar, corresponde a Inelcom.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Revisar CF3', resp: 'Inelcom' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'CF corregido', detalle: 'CF3 incluye todas las correcciones.', evidencia: 'CF3.pdf · hoy 07:35' },
      { estado: 'pendiente', titulo: 'Envío a facturar', detalle: 'Aún no se envía a facturar.', evidencia: 'Sin tarea' },
      { estado: 'inconsistente', titulo: 'Responsabilidad reportada', detalle: 'El AM ya resolvió la corrección.', evidencia: 'Quiebre NEXO · 10/12' },
    ],
    diagnostico: 'TIGO resolvió la corrección del CF. La responsabilidad pasa a Inelcom para revisar y enviar a facturar.',
    accion: 'Revisar el CF3 y enviar a facturar.',
    quiebreSugerido: 'CF corregido (CF3) cargado por el AM. Pendiente revisión y envío a facturar por parte de Inelcom.',
    reglas: ['FAC-01 · CF corregido'],
    cambios: [
      { fecha: 'Hoy', autor: 'AM', texto: 'Nueva versión del CF (CF3).', fuente: 'GIT' },
      { fecha: '10 dic', autor: 'JP', texto: 'Solicitud de corrección del CF.', fuente: 'GIT' },
    ],
    docs: {
      oc: DOC_OC_OK,
      cf: {
        estado: 'ok', resultado: 'Corrección completa',
        ref: 'CF2 anterior', analizado: 'CF3 nuevo',
        filas: [
          ['Instalación', '$700.000', '$560.000', 'corregido'],
          ['Cobro duplicado', '$80.000', '$0', 'corregido'],
          ['Servicio', 'Internet dedicado', 'Internet dedicado'],
        ],
        analisis: 'La nueva versión del CF incorpora todas las correcciones solicitadas.',
        accion: 'Enviar a facturar.',
      },
      correo: DOC_CORREO_NA,
    },
    kanban: { col: 'habilitado', accion: 'Revisar CF', motivo: 'Nueva versión del CF', facturable: true },
  },
  {
    id: 'CHI-00511', jp: 'Camila Rojas', cliente: 'Inmobiliaria Costanera',
    servicio: 'Conectividad edificio', flujo: 'Facturación',
    implementacion: 100, diasCC: 46, tareasAbiertas: 1, documentos: 7,
    reportado: { resp: 'TIGO', quiebre: 'Modificar CF' },
    detectado: { resp: 'TIGO', quiebre: 'Modificar CF' },
    resultado: 'consistente', motivo: 'Seguimiento vencido',
    resumen: 'La corrección del CF está pendiente en el AM. Pasaron 7 días desde el último seguimiento, por sobre el plazo del flujo.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Corrección CF pendiente', resp: 'TIGO' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Solicitud de corrección', detalle: 'Correo al AM registrado.', evidencia: 'Correo · 10/12' },
      { estado: 'pendiente', titulo: 'Seguimiento', detalle: '7 días sin seguimiento.', evidencia: 'Correo · 10/12' },
      { estado: 'cumple', titulo: 'Responsabilidad reportada', detalle: 'La corrección es del AM.', evidencia: 'Quiebre NEXO · 10/12' },
    ],
    diagnostico: 'Responsabilidad correcta. Corresponde reiterar la solicitud al AM.',
    accion: 'Reiterar la solicitud de corrección al AM.',
    quiebreSugerido: null,
    reglas: ['FAC-01 · CF corregido'],
    cambios: [{ fecha: '10 dic', autor: 'JP', texto: 'Solicitud de corrección del CF al AM.', fuente: 'GIT' }],
    docs: {
      oc: DOC_OC_OK, cf: DOC_CF_NA,
      correo: {
        estado: 'alerta', resultado: 'Respuesta pendiente',
        ref: 'Requisito', analizado: 'Correo analizado',
        filas: [
          ['Proyecto', 'CHI-00511', 'CHI-00511'],
          ['Destinatario', 'AM responsable', 'AM responsable'],
          ['Motivo', 'Corrección CF', 'Corrección CF'],
          ['Respuesta', 'Resolución', 'Sin respuesta', 'sinRespuesta'],
        ],
        analisis: 'El correo acredita el escalamiento, pero no hay una respuesta que resuelva la solicitud.',
        accion: 'Mantener el seguimiento y reiterar la solicitud.',
      },
    },
    kanban: { col: 'espera', accion: 'Modificar CF', motivo: 'Pendiente AM · 7 días' },
  },
  {
    id: 'CHI-00652', jp: 'Camila Rojas', cliente: 'Logística Puerto Sur',
    servicio: 'Enlace dedicado', flujo: 'Proveedores',
    implementacion: 100, diasCC: 27, tareasAbiertas: 1, documentos: 10,
    reportado: { resp: 'Inelcom', quiebre: 'Solicitar acta' },
    detectado: { resp: 'Inelcom', quiebre: 'Solicitar acta' },
    resultado: 'consistente', motivo: 'Nueva OC validada',
    resumen: 'TIGO corrigió la OC ayer y coincide con los Datos PEP. El JP ya actualizó el quiebre a "Solicitar acta".',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Solicitar acta', resp: 'Inelcom' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'OC vs. PEP', detalle: 'La nueva OC coincide con PEP.', evidencia: 'OC_4500210.pdf · 16/12' },
      { estado: 'cumple', titulo: 'Responsabilidad reportada', detalle: 'Inelcom debe solicitar el acta.', evidencia: 'Quiebre NEXO · 16/12' },
    ],
    diagnostico: 'Quiebre correcto y actualizado. Solicitar el acta para continuar.',
    accion: 'Solicitar el acta a TIGO.',
    quiebreSugerido: null,
    reglas: ['PRV-02 · OC vs. PEP'],
    cambios: [{ fecha: '16 dic', autor: 'TIGO', texto: 'OC corregida cargada.', fuente: 'GIT' }],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'habilitado', accion: 'Solicitar acta', motivo: 'OC corregida y validada', facturable: true },
  },
  {
    id: 'CHI-00231', jp: 'Camila Rojas', cliente: 'Clínica Santa Elena',
    servicio: 'Red de datos', flujo: 'Cierre',
    implementacion: 100, diasCC: 35, tareasAbiertas: 0, documentos: 15,
    reportado: { resp: 'TIGO', quiebre: 'Cierre cliente' },
    detectado: { resp: 'Inelcom', quiebre: 'Por validar cierre' },
    resultado: 'oportunidad', motivo: 'Sin bloqueos',
    resumen: 'Todos los flujos están finalizados y no hay tareas abiertas. Candidato a término.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Flujos finalizados', detalle: 'Los tres flujos están finalizados.', evidencia: '3 tareas cerradas' },
      { estado: 'cumple', titulo: 'Tareas abiertas', detalle: 'No hay tareas abiertas.', evidencia: 'GIT · 17/12' },
    ],
    diagnostico: 'Sin actividades bloqueantes. Gestionar el término.',
    accion: 'Gestionar el término del proyecto.',
    quiebreSugerido: 'Flujos finalizados. Proyecto en gestión de término por parte de Inelcom.',
    reglas: ['CIE-01 · Condiciones de cierre'],
    cambios: [{ fecha: '15 dic', autor: 'TIGO', texto: 'Monitoreo aprobado.', fuente: 'GIT' }],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'cierre', accion: 'Gestionar término', motivo: 'Sin bloqueos detectados' },
  },
  {
    id: 'CHI-00234', jp: 'Camila Rojas', cliente: 'Banco Regional',
    servicio: 'Enlace de respaldo', flujo: 'Cierre',
    implementacion: 100, diasCC: 40, tareasAbiertas: 0, documentos: 12,
    reportado: { resp: 'Inelcom', quiebre: 'Adjuntar evidencia' },
    detectado: { resp: 'Inelcom', quiebre: 'Adjuntar evidencia final' },
    resultado: 'oportunidad', motivo: 'Falta evidencia final',
    resumen: 'Flujos finalizados. Solo falta adjuntar la evidencia final para cerrar.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Flujos finalizados', detalle: 'Los tres flujos están finalizados.', evidencia: '3 tareas cerradas' },
      { estado: 'pendiente', titulo: 'Evidencia final', detalle: 'Falta el documento de conformidad.', evidencia: 'Sin documento' },
    ],
    diagnostico: 'Oportunidad de cierre una vez adjunta la evidencia final.',
    accion: 'Adjuntar la evidencia final y gestionar el término.',
    quiebreSugerido: null,
    reglas: ['CIE-01 · Condiciones de cierre'],
    cambios: [{ fecha: '13 dic', autor: 'TIGO', texto: 'Monitoreo aprobado.', fuente: 'GIT' }],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'cierre', accion: 'Adjuntar evidencia', motivo: 'Flujos finalizados' },
  },
  {
    id: 'CHI-00236', jp: 'Camila Rojas', cliente: 'Municipalidad de Lirquén',
    servicio: 'Internet dedicado', flujo: 'Cierre',
    implementacion: 100, diasCC: 31, tareasAbiertas: 0, documentos: 11,
    reportado: { resp: 'TIGO', quiebre: 'Cierre cliente' },
    detectado: { resp: 'Inelcom', quiebre: 'Paso a producción' },
    resultado: 'oportunidad', motivo: 'Correo de paso a producción',
    resumen: 'Flujos finalizados. Falta enviar el correo de paso a producción para cerrar.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Flujos finalizados', detalle: 'Los tres flujos están finalizados.', evidencia: '3 tareas cerradas' },
      { estado: 'pendiente', titulo: 'Paso a producción', detalle: 'No se registra el correo de paso a producción.', evidencia: 'Sin correo' },
    ],
    diagnostico: 'Oportunidad de cierre una vez enviado el correo de paso a producción.',
    accion: 'Enviar el correo de paso a producción.',
    quiebreSugerido: null,
    reglas: ['CIE-01 · Condiciones de cierre'],
    cambios: [{ fecha: '14 dic', autor: 'TIGO', texto: 'Monitoreo aprobado.', fuente: 'GIT' }],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'cierre', accion: 'Paso a producción', motivo: 'Correo pendiente' },
  },
  {
    id: 'CHI-00245', jp: 'Camila Rojas', cliente: 'Viña Los Maitenes',
    servicio: 'Conectividad rural', flujo: 'Cierre',
    implementacion: 100, diasCC: 26, tareasAbiertas: 0, documentos: 13,
    reportado: { resp: 'Inelcom', quiebre: 'Cierre cliente' },
    detectado: { resp: 'Inelcom', quiebre: 'Cerrar en NEXO' },
    resultado: 'oportunidad', motivo: 'Documentación completa',
    resumen: 'Documentación completa y flujos finalizados. Solo falta cerrar el proyecto en NEXO.',
    flujos: [
      { flujo: 'Facturación', situacion: 'Facturado', resp: 'Finalizado' },
      { flujo: 'Proveedores', situacion: 'Pago completado', resp: 'Finalizado' },
      { flujo: 'Monitoreo',   situacion: 'Aprobado', resp: 'Finalizado' },
    ],
    validaciones: [
      { estado: 'cumple', titulo: 'Flujos finalizados', detalle: 'Los tres flujos están finalizados.', evidencia: '3 tareas cerradas' },
      { estado: 'cumple', titulo: 'Documentación completa', detalle: 'Acta, HEM, CF y paso a producción.', evidencia: '13 documentos' },
    ],
    diagnostico: 'Listo para cerrar en NEXO.',
    accion: 'Cerrar el proyecto en NEXO.',
    quiebreSugerido: null,
    reglas: ['CIE-01 · Condiciones de cierre'],
    cambios: [{ fecha: '16 dic', autor: 'JP', texto: 'Correo de paso a producción enviado.', fuente: 'GIT' }],
    docs: { oc: DOC_OC_OK, cf: DOC_CF_NA, correo: DOC_CORREO_NA },
    kanban: { col: 'cierre', accion: 'Cerrar en NEXO', motivo: 'Documentación completa' },
  },
];

/* --------------------------------------------------------------------------
   Copiloto JP: preguntas predeterminadas y sus respuestas
   -------------------------------------------------------------------------- */
const COPILOTO = [
  {
    id: 'hoy', pregunta: '¿Qué proyectos debería gestionar hoy?', icono: 'i-target',
    intro: 'Identifiqué 12 actividades que requieren tu gestión. Te recomiendo priorizar estas tres por su impacto en el avance de los proyectos.',
    tipo: 'prioridades',
    items: [
      { id: 'CHI-02481', accion: 'Gestionar firmas del acta', motivo: 'TIGO completó su gestión hace 5 días.', etiqueta: 'Hace 5 días', tono: 'warning' },
      { id: 'CHI-00324', accion: 'Enviar a monitoreo', motivo: 'El plazo para crear la tarea vence hoy.', etiqueta: 'Vence hoy', tono: 'error' },
      { id: 'CHI-00412', accion: 'Revisar concepto facturable', motivo: 'Hay una nueva versión del CF con las correcciones.', etiqueta: 'Nuevo hoy', tono: 'brand' },
    ],
    pie: 'Las otras 9 actividades están en Continuidad.',
  },
  {
    id: 'cerrar', pregunta: '¿Qué proyectos puedo cerrar?', icono: 'i-flag',
    intro: 'Cuatro proyectos son candidatos a término. Verifica las evidencias finales antes de cerrar.',
    tipo: 'tabla',
    items: [
      { id: 'CHI-00231', accion: 'Gestionar término', motivo: 'Sin bloqueos detectados' },
      { id: 'CHI-00234', accion: 'Adjuntar evidencia final', motivo: 'Falta el documento de conformidad' },
      { id: 'CHI-00236', accion: 'Enviar correo de paso a producción', motivo: 'Correo pendiente' },
      { id: 'CHI-00245', accion: 'Cerrar en NEXO', motivo: 'Documentación completa' },
    ],
  },
  {
    id: 'tigo', pregunta: '¿Qué proyectos resolvió TIGO?', icono: 'i-circle-check',
    intro: 'TIGO resolvió tres solicitudes que ahora requieren tu continuidad.',
    tipo: 'tabla',
    items: [
      { id: 'CHI-02481', accion: 'Gestionar firmas', motivo: 'Acta generada el 12/12' },
      { id: 'CHI-00412', accion: 'Revisar correcciones', motivo: 'CF actualizado hoy' },
      { id: 'CHI-00652', accion: 'Solicitar acta', motivo: 'OC corregida, consistente con PEP' },
    ],
  },
  {
    id: 'escalar', pregunta: '¿Qué proyectos debo escalar?', icono: 'i-send',
    intro: 'Estas solicitudes superan el plazo de seguimiento. Puedo prepararte un borrador de correo para cada una.',
    tipo: 'escalar',
    items: [
      { id: 'CHI-00511', accion: 'Reiterar solicitud al AM', motivo: 'Corrección de CF', dias: 7 },
      { id: 'CHI-00216', accion: 'Escalar seguimiento HEM', motivo: 'HEM en proceso', dias: 9 },
      { id: 'CHI-00211', accion: 'Solicitar respuesta de OC', motivo: 'Corrección de OC', dias: 6 },
    ],
  },
];

/* Inicio del JP (Copiloto JP): resumen del día, cartera y novedades */
const HOME_JP = {
  fecha: '17 de diciembre',
  resumen: 'Hoy puedes avanzar 3 proyectos prioritarios. TIGO resolvió 3 solicitudes que esperan tu continuidad y el plazo de CHI-00324 vence hoy.',
  cartera: [ // suma KPI_CARTERA_JP.cartera (42)
    { label: 'Esperando a TIGO',  n: 18, tono: 'tigo' },
    { label: 'Puedes avanzar',    n: 12, tono: 'inelcom' },
    { label: 'Listos para cerrar', n: 4, tono: 'cierre' },
    { label: 'Al día',             n: 8, tono: 'neutral' },
  ],
  novedades: [
    { id: 'CHI-00324', icono: 'i-clock', tono: 'error', texto: 'El plazo para crear la tarea de monitoreo vence hoy.', cuando: 'Hoy' },
    { id: 'CHI-00412', icono: 'i-file-text', tono: 'brand', texto: 'Llegó una nueva versión del CF (CF3) con las correcciones.', cuando: 'Hoy 07:35' },
    { id: 'CHI-00652', icono: 'i-circle-check', tono: 'success', texto: 'TIGO cargó la OC corregida y es consistente con el PEP.', cuando: 'Ayer 16:20' },
    { id: 'CHI-02481', icono: 'i-file-text', tono: 'brand', texto: 'TIGO generó el acta de pago a proveedor; falta gestionar las firmas.', cuando: 'Hace 5 días' },
    { id: 'CHI-00511', icono: 'i-mail', tono: 'warning', texto: 'El AM lleva 7 días sin responder la corrección del CF.', cuando: 'Hace 7 días', escalar: true },
    { id: 'CHI-00216', icono: 'i-clock', tono: 'warning', texto: 'La HEM lleva 9 días en proceso en TIGO sin fecha compromiso.', cuando: 'Hace 9 días', escalar: true },
  ],
};

/* Borradores del asistente de escalamiento */
/* --------------------------------------------------------------------------
   Mantenedor del quiebre en GIT
   Opciones tomadas de "Planilla JP Local_v4.xlsx" (hoja Opciones). El lado
   (TIGO o Inelcom) de cada responsabilidad es una propuesta para el
   prototipo: ajustarlo cuando el negocio lo confirme. % de avance e
   "Informa a cliente" no vienen en la planilla: sus opciones son de ejemplo.
   -------------------------------------------------------------------------- */
const QUIEBRE_GIT = {
  avance: [
    '10% - Inicio y análisis', '25% - Ingeniería y diseño', '40% - Compras y logística',
    '60% - Instalación', '75% - Pruebas y habilitación', '90% - Cierre cliente', '100% - Cierre de proyecto',
  ],
  termometro: ['Tranquilo', 'Molesto', 'Enojado'],
  responsabilidades: [
    { nombre: 'Gestión de Proyecto', lado: 'Inelcom', causas: ['Proceso Inicio y Análisis de proyecto', 'Regularización Rechazo Monitoreo', 'Regularización Rechazo Provisión/Facturación', 'Envío a Monitoreo', 'Pendiente Memoria Técnica', 'En proceso de Cierre de Proyecto', 'Otros'] },
    { nombre: 'Paso a Operaciones', lado: 'Inelcom', causas: ['Pendiente aprobación documentación', 'Pendiente formalización de Paso a Operaciones', 'Otros'] },
    { nombre: 'Asesor de acreditación', lado: 'Inelcom', causas: ['En proceso de recopilación de documentación', 'Pendiente formalización EECC asignadas', 'Pendiente aprobación de Documentación por Cliente', 'Pendiente Carpeta de Arranque', 'Pendiente Charlas de Inducción', 'Pendiente entrega pases de trabajo', 'Pendiente asignación Personal Acreditación', 'Pendiente carga de documentos en Plataforma', 'Otros'] },
    { nombre: 'Especialistas', lado: 'Inelcom', causas: ['Pendiente Entrega PDT', 'Pendiente Entrega Informe de Pruebas', 'Pendiente Asignación Especialista', 'Pendiente confirmación ventana de habilitación', 'Pendiente configuración servicios', 'Pendiente Validación Servicios', 'Pendiente de Cierre de Tareas (GIT)', 'Otros'] },
    { nombre: 'Preventa Diseño', lado: 'Inelcom', causas: ['Pendiente rediseño de solución', 'Pendiente Kick Off Interno', 'Pendiente entrega Modelo de Servicios', 'Pendiente Aprobación Envío CC', 'Otros'] },
    { nombre: 'Ejecutado', lado: 'Inelcom', causas: ['Provisionado', 'Facturado'] },
    { nombre: 'Terminado', lado: 'Inelcom', causas: ['Terminado en Q e I+R'] },
    { nombre: 'Comercial Cliente', lado: 'TIGO', causas: ['Pendiente Modificación Concepto facturable', 'Pendiente reunión comercial - cliente', 'Pendiente Avance CC', 'Pendiente documentación Portabilidad', 'Pendiente primer contacto con cliente', 'Pendiente entrega contacto técnico cliente', 'Pendiente validación condiciones Clima/Energía/Rack en sitio Cliente', 'Pendiente permisos de ingreso a sitio Cliente', 'Pendiente validación servicios por parte cliente', 'Cliente detiene proyecto (Freezing)', 'Pendiente firma Acta de Cierre', 'Pendiente OC/HES por parte Cliente', 'Pendiente firma de Contrato', 'Pendiente Activación Planes de Minutos', 'Otros'] },
    { nombre: 'Facturación', lado: 'TIGO', causas: ['Pendiente Provisión/Facturación', 'Regularización Rechazo Facturación', 'Facturación Parcial', 'Facturación Anticipada'] },
    { nombre: 'Proveedores', lado: 'TIGO', causas: ['Pendiente Asignación JP Proveedor', 'Pendiente entrega servicios/equipos', 'Otros'] },
    { nombre: 'Mesa de Compras', lado: 'TIGO', causas: ['Proveedor sin contrato', 'En proceso de adjudicación', 'Proveedor no adjudicado', 'Otros'] },
    { nombre: 'Compras Equipos', lado: 'TIGO', causas: ['Falta de Equipos', 'Llegada de Equipos', 'Pendiente Disponibilización Equipos', 'Pendiente Despacho Equipos'] },
    { nombre: 'Analistas', lado: 'TIGO', causas: ['Creación de Flujos @tiempo', 'Proceso OC a Proveedores'] },
    { nombre: 'Mayorista', lado: 'TIGO', causas: ['Pendiente OC a Mayorista', 'Pendiente Asignación JP Mayorista', 'Pendiente entrega feedback servicios', 'Pendiente asignación Especialista', 'Otros'] },
    { nombre: 'RED', lado: 'TIGO', causas: ['Pendiente Asignación IP', 'Pendiente envío nóminas', 'Pendiente Ingeniería de Detalles', 'Pendiente PEXT', 'Pendiente entrega de Recursos Tx', 'Pendiente FEN', 'Pendiente Acreditación', 'Pendiente envío evidencias de instalación', 'Aprobación de Sobrecostos', 'Permisos MOP/Serviu/Municipales', 'Cambio Topología (GPON/P2P)', 'Pendiente Cierre Tarea GIT (Tarea de IP)', 'Pendiente avance flujo @ Siptrunk', 'Agendado - En instalaciones'] },
    { nombre: 'TTECH', lado: 'TIGO', causas: ['Pendiente asignación JP TCCT', 'Pendiente Asignación Especialistas TCCT', 'Pendiente llegada equipamiento TCCT', 'Pendiente PAP SOC/CLOUD', 'Pendiente Envío Licencias', 'Otros'] },
    { nombre: 'Jefe de Producto', lado: 'TIGO', causas: ['Contrato sin $', 'Contrato Vencido'] },
    { nombre: 'Cancelación', lado: 'TIGO', causas: ['Pendiente aprobación de A.M.', 'En proceso de Logística Inversa', 'Definición traspaso costos a cliente', 'Pendiente aprobación de CC', 'Otros'] },
  ],
  /* Próxima ejecución de la automatización que carga los quiebres en GIT */
  ejecucion: { ultima: '14:00', proxima: '15:00' },
};

/* Cómo se traduce cada quiebre del prototipo a responsabilidad y tipo de causa de GIT */
const QUIEBRE_MAPA = {
  'Solicitar acta proveedor': ['Proveedores', 'Otros'],
  'Gestionar firmas': ['Gestión de Proyecto', 'Otros'],
  'HEM en proceso': ['Facturación', 'Pendiente Provisión/Facturación'],
  'OC pendiente': ['Comercial Cliente', 'Pendiente OC/HES por parte Cliente'],
  'Generar acta': ['Gestión de Proyecto', 'Otros'],
  'Enviar a monitoreo': ['Gestión de Proyecto', 'Envío a Monitoreo'],
  'Modificar CF': ['Comercial Cliente', 'Pendiente Modificación Concepto facturable'],
  'Cierre cliente': ['Comercial Cliente', 'Pendiente firma Acta de Cierre'],
  'Por validar cierre': ['Gestión de Proyecto', 'En proceso de Cierre de Proyecto'],
  'Adjuntar evidencia': ['Gestión de Proyecto', 'En proceso de Cierre de Proyecto'],
  'Validar acta firmada': ['Comercial Cliente', 'Pendiente validación servicios por parte cliente'],
  'Revisar CF': ['Gestión de Proyecto', 'Regularización Rechazo Provisión/Facturación'],
  'Solicitar acta': ['Gestión de Proyecto', 'Otros'],
  'Adjuntar evidencia final': ['Gestión de Proyecto', 'En proceso de Cierre de Proyecto'],
  'Paso a producción': ['Paso a Operaciones', 'Pendiente formalización de Paso a Operaciones'],
  'Cerrar en NEXO': ['Gestión de Proyecto', 'En proceso de Cierre de Proyecto'],
};

const CONTACTOS_CLIENTE = ['Patricia Muñoz', 'Rodrigo Saavedra', 'Carolina Díaz', 'Felipe Araya', 'Javiera Contreras', 'Andrés Vergara', 'Marcela Rivas', 'Tomás Fuentealba', 'Daniela Paredes'];

const CORREOS = {
  'CHI-00511': {
    tema: 'Modificación de CF', destinatario: 'AM responsable', ultimo: 'Hace 7 días',
    asunto: 'Seguimiento corrección CF – CHI-00511',
    quiebre: 'Corrección de CF solicitada al AM el 10/12 y reiterada el 17/12. Pendiente respuesta para continuar con la facturación.',
    cuerpo: 'Estimado/a:\n\nJunto con saludar, quisiera reiterar la solicitud de corrección del concepto facturable del proyecto CHI-00511, que continúa pendiente de resolución.\n\nAgradeceré confirmar el estado de la gestión y la fecha estimada de disponibilidad del documento corregido, para continuar con el proceso de facturación.\n\nSaludos,\nCamila Rojas\nJefe de proyecto · Inelcom',
  },
  'CHI-00216': {
    tema: 'HEM en proceso', destinatario: 'Responsable HEM · TIGO', ultimo: 'Hace 9 días',
    asunto: 'Seguimiento HEM – CHI-00216',
    quiebre: 'HEM en proceso en TIGO desde el 26/11. Seguimiento escalado el 17/12; pendiente fecha compromiso.',
    cuerpo: 'Estimado/a:\n\nJunto con saludar, escribo para dar seguimiento a la HEM del proyecto CHI-00216. El acta firmada está disponible desde el 25/11 y la tarea HEM se encuentra abierta desde el 26/11.\n\nAgradeceré informar el estado de la gestión y una fecha compromiso, para continuar con el proceso de pago a proveedor.\n\nSaludos,\nCamila Rojas\nJefe de proyecto · Inelcom',
  },
  'CHI-00211': {
    tema: 'Corrección de OC', destinatario: 'Contraparte OC · TIGO', ultimo: 'Hace 6 días',
    asunto: 'Corrección de OC – CHI-00211',
    quiebre: 'Corrección de OC solicitada a TIGO el 11/12 por diferencia de $70.000. Solicitud reiterada el 17/12.',
    cuerpo: 'Estimado/a:\n\nJunto con saludar, reitero la solicitud de corrección de la orden de compra del proyecto CHI-00211. El monto neto de la OC ($780.000) no coincide con los Datos PEP ($850.000), con una diferencia de $70.000.\n\nAgradeceré confirmar si la OC será corregida o si la diferencia está autorizada.\n\nSaludos,\nCamila Rojas\nJefe de proyecto · Inelcom',
  },
};

/* Fuente Histórico: proyectos similares ya validados, por flujo */
const HISTORICO_FLUJO = {
  Proveedores: { casos: 23, dias: 6, diasCC: 48 },
  'Facturación': { casos: 17, dias: 9, diasCC: 55 },
  Monitoreo:   { casos: 12, dias: 3, diasCC: 31 },
  Cierre:      { casos: 31, dias: 4, diasCC: 38 },
};

/* Columnas del tablero de Continuidad */
const COLUMNAS = [
  { id: 'espera',     titulo: 'En espera externa', tono: 'tigo' },
  { id: 'habilitado', titulo: 'Habilitado para avanzar', tono: 'inelcom' },
  { id: 'cierre',     titulo: 'Oportunidades de cierre', tono: 'cierre' },
];

/* --------------------------------------------------------------------------
   Copiloto Supervisor: avance de los JP del equipo
   Un proyecto está detenido cuando supera el SLA de su estado sin
   movimientos (tareas, notas, documentos o cambios de quiebre en GIT/NEXO).
   SLA provisorios, inventados para el prototipo.
   -------------------------------------------------------------------------- */
const SLA_EQUIPO = {
  inconsistente: { label: 'Quiebre inconsistente',       corto: 'Inconsistente',    sla: 2 },
  habilitado:    { label: 'Habilitado para avanzar',     corto: 'Habilitado',       sla: 3 },
  cierre:        { label: 'Oportunidad de cierre',       corto: 'Oportunidad de cierre', sla: 5 },
  tigo:          { label: 'Espera TIGO sin seguimiento', corto: 'TIGO sin seguimiento', sla: 7 },
};
const UMBRAL_APOYO = 15; // % de la cartera detenida desde el que un JP queda "Detenido"

const HOME_SUP = {
  fecha: '17 de diciembre',
  resumen: 'Dos de tus seis JP están detenidos: Juan concentra 14 de los 25 proyectos detenidos y no registra movimientos desde el 09/12. Valentina tiene 5 seguimientos a TIGO que vencen mañana.',
  novedades: [
    { jp: 'Juan Herrera',   icono: 'i-alert-circle', tono: 'error',   texto: 'Juan Herrera no registra movimientos desde el 09/12.', cuando: 'Hace 8 días' },
    { jp: 'Matías Fuentes', icono: 'i-trending-down', tono: 'warning', texto: 'Matías Fuentes bajó de 31 a 16 movimientos semanales.', cuando: 'Esta semana' },
    { jp: 'Valentina Soto', icono: 'i-clock', tono: 'warning', texto: 'Vencen mañana 5 seguimientos a TIGO de Valentina Soto.', cuando: 'Mañana' },
    { jp: 'Camila Rojas',   icono: 'i-refresh', tono: 'brand', texto: 'Camila Rojas actualizó 6 quiebres con la sugerencia de NEXO IA.', cuando: 'Hoy 08:50' },
    { jp: 'Diego Muñoz',    icono: 'i-circle-check', tono: 'success', texto: 'Diego Muñoz cerró 2 proyectos en NEXO.', cuando: 'Ayer' },
    { jp: 'Fernanda Lagos', icono: 'i-send', tono: 'success', texto: 'Fernanda Lagos escaló 3 solicitudes a TIGO dentro del plazo.', cuando: 'Ayer' },
  ],
};

/* Cartera por estado (suma 165, el total de la PPT), movimientos diarios de
   los últimos 7 días y proyectos sin movimiento cerca o sobre el SLA. */
const EQUIPO = [
  {
    nombre: 'Juan Herrera', alerta: '12 oportunidades de cierre · 8 días sin movimiento', extra: '+2 por facturar', cartera: 22, mix: [4, 3, 12, 3],
    mov: [0, 0, 0, 0, 0, 0, 0], movAnt: 9, cierresMes: 1, promCC: 74, ultimoMov: '09/12',
    frase: 'Tiene 12 proyectos en oportunidad de cierre hace 8 días y 0 movimientos.',
    detalle: 'Sin actividad en GIT ni NEXO desde el 09/12. Además, 2 proyectos habilitados para facturar esperan su gestión.',
    detenidos: [
      { id: 'CHI-01802', cliente: 'Constructora Andes', accion: 'Gestionar término', cat: 'cierre', dias: 8 },
      { id: 'CHI-01805', cliente: 'Clínica Alemana Sur', accion: 'Adjuntar evidencia final', cat: 'cierre', dias: 8 },
      { id: 'CHI-01811', cliente: 'Pesquera Austral', accion: 'Cerrar en NEXO', cat: 'cierre', dias: 8 },
      { id: 'CHI-01814', cliente: 'Hotel Cordillera', accion: 'Paso a producción', cat: 'cierre', dias: 8 },
      { id: 'CHI-01817', cliente: 'Colegio Los Aromos', accion: 'Gestionar término', cat: 'cierre', dias: 8 },
      { id: 'CHI-01820', cliente: 'Transportes Ruta 5', accion: 'Cerrar en NEXO', cat: 'cierre', dias: 8 },
      { id: 'CHI-01823', cliente: 'Viña Santa Rita Sur', accion: 'Adjuntar evidencia final', cat: 'cierre', dias: 8 },
      { id: 'CHI-01826', cliente: 'Municipalidad de Tomé', accion: 'Gestionar término', cat: 'cierre', dias: 8 },
      { id: 'CHI-01829', cliente: 'Banco del Pacífico', accion: 'Cerrar en NEXO', cat: 'cierre', dias: 8 },
      { id: 'CHI-01832', cliente: 'Farmacias del Valle', accion: 'Paso a producción', cat: 'cierre', dias: 8 },
      { id: 'CHI-01835', cliente: 'Agrícola Los Olmos', accion: 'Gestionar término', cat: 'cierre', dias: 8 },
      { id: 'CHI-01838', cliente: 'Retail Norte SpA', accion: 'Cerrar en NEXO', cat: 'cierre', dias: 8 },
      { id: 'CHI-01841', cliente: 'Logística Biobío', accion: 'Revisar CF', cat: 'habilitado', dias: 8, fact: true },
      { id: 'CHI-01844', cliente: 'Minera Las Vertientes', accion: 'Solicitar acta', cat: 'habilitado', dias: 8, fact: true },
    ],
    mensaje: 'Hola Juan, ¿cómo vas?\n\nRevisando la cartera vi que tienes 12 proyectos en oportunidad de cierre que no registran movimientos desde el 09/12, y 2 proyectos habilitados para facturar (CHI-01841 y CHI-01844).\n\n¿Hay algo que te esté frenando? Si te parece, revisemos juntos hoy cuáles podemos cerrar esta semana.\n\nSaludos,\nRodrigo',
    actividad: [
      { fecha: '09 dic', texto: 'Actualizó el quiebre de CHI-01808 a "Gestionar término".' },
      { fecha: '05 dic', texto: 'Cerró CHI-01790 en NEXO.' },
      { fecha: '04 dic', texto: 'Adjuntó el acta firmada de CHI-01796.' },
    ],
  },
  {
    nombre: 'Matías Fuentes', alerta: '7 habilitados · hasta 6 días sin movimiento', extra: '+2 quiebres inconsistentes', cartera: 34, mix: [12, 11, 5, 6],
    mov: [5, 4, 3, 2, 1, 1, 0], movAnt: 31, cierresMes: 2, promCC: 58, ultimoMov: 'Ayer',
    frase: 'Tiene 7 proyectos habilitados para avanzar sin movimiento hace hasta 6 días.',
    detalle: 'Además, 2 quiebres inconsistentes sin corregir. Su actividad bajó de 31 a 16 movimientos semanales.',
    detenidos: [
      { id: 'CHI-02485', cliente: 'Transportes del Norte', accion: 'Enviar a monitoreo', cat: 'habilitado', dias: 6 },
      { id: 'CHI-01902', cliente: 'Supermercados Austral', accion: 'Revisar CF', cat: 'habilitado', dias: 6, fact: true },
      { id: 'CHI-01906', cliente: 'Clínica Las Condes Sur', accion: 'Solicitar acta', cat: 'habilitado', dias: 5, fact: true },
      { id: 'CHI-01909', cliente: 'Inmobiliaria Bosque', accion: 'Gestionar firmas', cat: 'habilitado', dias: 5, fact: true },
      { id: 'CHI-01913', cliente: 'Puerto Coronel', accion: 'Enviar a monitoreo', cat: 'habilitado', dias: 5 },
      { id: 'CHI-01917', cliente: 'Universidad Austral', accion: 'Revisar CF', cat: 'habilitado', dias: 4, fact: true },
      { id: 'CHI-01920', cliente: 'Celulosa del Sur', accion: 'Solicitar acta', cat: 'habilitado', dias: 4 },
      { id: 'CHI-02488', cliente: 'Laboratorio Andino', accion: 'Actualizar quiebre', cat: 'inconsistente', dias: 4 },
      { id: 'CHI-01924', cliente: 'Constructora Itata', accion: 'Actualizar quiebre', cat: 'inconsistente', dias: 4 },
    ],
    mensaje: 'Hola Matías, ¿cómo vas?\n\nVi que 7 proyectos habilitados para avanzar llevan varios días sin movimiento (4 de ellos se pueden facturar) y que hay 2 quiebres por corregir: CHI-02488 y CHI-01924.\n\n¿Tienes alguna carga extra esta semana? Avísame si necesitas que redistribuyamos algo.\n\nSaludos,\nRodrigo',
    actividad: [
      { fecha: '16 dic', texto: 'Agregó una nota de seguimiento en CHI-01930.' },
      { fecha: '15 dic', texto: 'Solicitó la corrección de OC de CHI-01911.' },
      { fecha: '12 dic', texto: 'Cerró CHI-01884 en NEXO.' },
    ],
  },
  {
    nombre: 'Camila Rojas', alerta: '2 proyectos · hasta 9 días sin movimiento', extra: '3 vencen pronto', cartera: 42, mix: [18, 12, 4, 8],
    mov: [6, 5, 7, 4, 6, 5, 8], movAnt: 38, cierresMes: 3, promCC: 49, ultimoMov: 'Hoy 08:50',
    frase: 'Tiene 2 proyectos detenidos y 3 por vencer, en una cartera que avanza.',
    detalle: 'CHI-02481 lleva 5 días sin gestionar las firmas del acta y la HEM de CHI-00216 lleva 9 días sin escalar.',
    detenidos: [
      { id: 'CHI-00216', cliente: 'Farmacias Central', accion: 'Escalar seguimiento HEM', cat: 'tigo', dias: 9 },
      { id: 'CHI-02481', cliente: 'Retail Austral SpA', accion: 'Gestionar firmas', cat: 'habilitado', dias: 5, fact: true },
      { id: 'CHI-00511', cliente: 'Inmobiliaria Costanera', accion: 'Reiterar solicitud al AM', cat: 'tigo', dias: 7 },
      { id: 'CHI-00211', cliente: 'Minera Cerro Alto', accion: 'Solicitar respuesta de OC', cat: 'tigo', dias: 6 },
      { id: 'CHI-00324', cliente: 'Supermercados Lago', accion: 'Enviar a monitoreo', cat: 'habilitado', dias: 3 },
    ],
    mensaje: 'Hola Camila, ¿cómo vas?\n\nTu cartera viene avanzando bien. Solo me quedan dos pendientes: las firmas del acta de CHI-02481 (5 días) y el escalamiento de la HEM de CHI-00216 (9 días). Hoy vence además el envío a monitoreo de CHI-00324.\n\nSaludos,\nRodrigo',
    actividad: [
      { fecha: '17 dic', texto: 'Actualizó 6 quiebres con la sugerencia de NEXO IA.' },
      { fecha: '16 dic', texto: 'Solicitó el acta de CHI-00652.' },
      { fecha: '15 dic', texto: 'Cerró CHI-00198 en NEXO.' },
    ],
  },
  {
    nombre: 'Valentina Soto', alerta: '5 seguimientos a TIGO vencen mañana', extra: null, cartera: 27, mix: [14, 5, 3, 5],
    mov: [3, 2, 4, 2, 3, 1, 2], movAnt: 19, cierresMes: 2, promCC: 55, ultimoMov: 'Hoy 09:10',
    frase: 'Tiene 5 solicitudes a TIGO sin seguimiento hace 6 días.',
    detalle: 'Vencen mañana (SLA de 7 días). El resto de su cartera está dentro de plazo.',
    detenidos: [
      { id: 'CHI-02051', cliente: 'Hospital Regional Sur', accion: 'Reiterar corrección de CF', cat: 'tigo', dias: 6 },
      { id: 'CHI-02055', cliente: 'Forestal Arauco Norte', accion: 'Seguimiento HEM', cat: 'tigo', dias: 6 },
      { id: 'CHI-02058', cliente: 'Cementos del Pacífico', accion: 'Solicitar OC corregida', cat: 'tigo', dias: 6 },
      { id: 'CHI-02062', cliente: 'Clínica Valparaíso', accion: 'Seguimiento de acta', cat: 'tigo', dias: 6 },
      { id: 'CHI-02066', cliente: 'Aguas del Valle', accion: 'Seguimiento HEM', cat: 'tigo', dias: 6 },
    ],
    mensaje: 'Hola Valentina, ¿cómo vas?\n\nTe aviso que mañana vencen 5 seguimientos a TIGO (CHI-02051, 02055, 02058, 02062 y 02066). Si alguno no tiene respuesta, NEXO IA te puede preparar el correo de escalamiento.\n\nSaludos,\nRodrigo',
    actividad: [
      { fecha: '17 dic', texto: 'Creó la tarea de monitoreo de CHI-02070.' },
      { fecha: '16 dic', texto: 'Adjuntó evidencia final de CHI-02487.' },
      { fecha: '13 dic', texto: 'Cerró CHI-02040 en NEXO.' },
    ],
  },
  {
    nombre: 'Diego Muñoz', alerta: 'Sin proyectos detenidos', extra: null, cartera: 24, mix: [9, 4, 2, 9],
    mov: [4, 3, 5, 3, 4, 2, 3], movAnt: 22, cierresMes: 5, promCC: 41, ultimoMov: 'Hoy 09:25',
    frase: 'Cartera al día: 24 movimientos esta semana y 5 cierres en el mes.',
    detalle: 'Todos sus proyectos están dentro del SLA de su estado.',
    detenidos: [], mensaje: null,
    actividad: [
      { fecha: '17 dic', texto: 'Revisó el CF2 de CHI-02486.' },
      { fecha: '16 dic', texto: 'Cerró CHI-02110 y CHI-02114 en NEXO.' },
      { fecha: '15 dic', texto: 'Solicitó el acta de CHI-02482.' },
    ],
  },
  {
    nombre: 'Fernanda Lagos', alerta: 'Sin proyectos detenidos', extra: '11 esperan a TIGO con seguimiento', cartera: 16, mix: [11, 1, 1, 3],
    mov: [2, 2, 3, 1, 2, 2, 3], movAnt: 14, cierresMes: 1, promCC: 63, ultimoMov: 'Ayer',
    frase: '11 proyectos esperan a TIGO, todos con seguimiento dentro del plazo.',
    detalle: 'La espera no depende de su gestión: escaló 3 solicitudes esta semana.',
    detenidos: [], mensaje: null,
    actividad: [
      { fecha: '16 dic', texto: 'Escaló 3 solicitudes a TIGO por HEM y OC.' },
      { fecha: '12 dic', texto: 'Cerró CHI-02205 en NEXO.' },
      { fecha: '10 dic', texto: 'Registró el seguimiento de CHI-02211.' },
    ],
  },
];
const MIX_EQUIPO = [
  { label: 'Esperan a TIGO', tono: 'tigo' },
  { label: 'Habilitados', tono: 'inelcom' },
  { label: 'Oportunidad de cierre', tono: 'cierre' },
  { label: 'Al día', tono: 'neutral' },
];

/* Consultas predefinidas del copiloto del supervisor */
const COPILOTO_SUP = [
  {
    id: 'apoyo', pregunta: '¿Qué JP necesita apoyo hoy?', icono: 'i-users', tipo: 'equipo',
    intro: 'Dos JP están detenidos y dos tienen plazos por vencer. Te sugiero conversar primero con Juan: lleva 8 días sin movimientos.',
    items: [
      { jp: 'Juan Herrera', accion: '14 proyectos detenidos', motivo: '12 en oportunidad de cierre sin movimiento hace 8 días.', etiqueta: 'Detenido', tono: 'error' },
      { jp: 'Matías Fuentes', accion: '9 proyectos detenidos', motivo: '7 habilitados para avanzar y 2 quiebres inconsistentes.', etiqueta: 'Detenido', tono: 'error' },
      { jp: 'Valentina Soto', accion: '5 seguimientos por vencer', motivo: 'Solicitudes a TIGO que vencen mañana.', etiqueta: 'En riesgo', tono: 'warning' },
      { jp: 'Camila Rojas', accion: '2 proyectos detenidos', motivo: 'Firmas de CHI-02481 y HEM de CHI-00216.', etiqueta: 'En riesgo', tono: 'warning' },
    ],
  },
  {
    id: 'antiguos', pregunta: '¿Qué proyectos llevan más tiempo sin movimiento?', icono: 'i-clock', tipo: 'equipo',
    intro: 'Estos proyectos son los que más superan el SLA de su estado.',
    items: [
      { id: 'CHI-00216', jp: 'Camila Rojas', accion: 'Escalar seguimiento HEM', motivo: 'Camila Rojas · Espera TIGO sin seguimiento (SLA 7 días)', etiqueta: '9 días', tono: 'error' },
      { id: 'CHI-01841', jp: 'Juan Herrera', accion: 'Revisar CF', motivo: 'Juan Herrera · Habilitado para avanzar (SLA 3 días)', etiqueta: '8 días', tono: 'error' },
      { id: 'CHI-01802', jp: 'Juan Herrera', accion: 'Gestionar término', motivo: 'Juan Herrera · y otros 11 en oportunidad de cierre (SLA 5 días)', etiqueta: '8 días', tono: 'error' },
      { id: 'CHI-02485', jp: 'Matías Fuentes', accion: 'Enviar a monitoreo', motivo: 'Matías Fuentes · Habilitado para avanzar (SLA 3 días)', etiqueta: '6 días', tono: 'error' },
    ],
  },
  {
    id: 'facturacion', pregunta: '¿Cuánta facturación está detenida?', icono: 'i-file-spreadsheet', tipo: 'equipo',
    intro: '7 proyectos habilitados para facturar no registran movimiento. Destrabarlos depende de gestión interna, no de TIGO.',
    items: [
      { jp: 'Matías Fuentes', accion: '4 proyectos', motivo: 'Revisar CF, solicitar actas y gestionar firmas.', etiqueta: 'Hasta 6 días', tono: 'error' },
      { jp: 'Juan Herrera', accion: '2 proyectos', motivo: 'CHI-01841 (revisar CF) y CHI-01844 (solicitar acta).', etiqueta: '8 días', tono: 'error' },
      { jp: 'Camila Rojas', accion: '1 proyecto', motivo: 'CHI-02481: gestionar firmas del acta.', etiqueta: '5 días', tono: 'error' },
    ],
  },
  {
    id: 'semana', pregunta: 'Resumen semanal del equipo', icono: 'i-bar-chart', tipo: 'texto',
    intro: 'Así avanzó tu equipo en los últimos 7 días:',
    puntos: [
      '113 movimientos en total, 15 % menos que la semana anterior. La baja se explica por Juan (0) y Matías (16, antes 31).',
      '25 proyectos detenidos sobre el SLA: 14 de Juan, 9 de Matías y 2 de Camila.',
      'Diego y Fernanda mantienen su cartera al día; Fernanda tiene la mayor espera de TIGO, pero con seguimiento.',
      '14 cierres en el mes. Destrabar las oportunidades de cierre de Juan sumaría hasta 12 más.',
    ],
  },
];
