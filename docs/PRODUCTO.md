# Producto

## Para quién y para qué

App de **uso estrictamente personal** para una persona con disautonomía
(síncope, presíncope, mareos, taquicardia postural). Debe ayudarla a:

- Registrar **episodios** (desmayos / casi desmayos) con el mínimo esfuerzo.
- Recordar **pastillas** y **controles médicos**.
- Anotar **mediciones manuales** (tensiómetro y oxímetro; no usa reloj).
- Generar **reportes PDF** para sus médicos.

Principio rector: **en un mal momento ella no debe pensar ni escribir.**
Menos toques, textos grandes, cero fricción.

## Fuera de alcance

Multiusuario, sincronización, compartir datos con terceros, servidor,
cuentas, tiendas de aplicaciones (se distribuye por build interno),
y cualquier recomendación médica o diagnóstico. El reloj inteligente queda
para después del MVP y solo para **leer** el pulso desde Health Connect
(Épica 7 del backlog). La
app **registra y recuerda**, no aconseja. Debe mostrar el aviso "Esta app no
reemplaza la atención médica".

## Funciones

### Episodios (lo más importante)
- Botón grande en Hoy. Un toque guarda la fecha y hora actual; los detalles
  se completan después y son todos opcionales.
- Tipo: desmayo o casi desmayo.
- Detalles: duración, qué hacía (de pie, sentada, ducha, ejercicio, comida
  reciente), calor, síntomas previos, si se golpeó, recuperación, notas,
  ciclo menstrual.
- Editable después. Nunca borrado físico: borrado suave. Única excepción:
  "Deshacer" en los 10 s tras el toque borra la fila (fue un error, no un dato).

### Pastillas
- Nombre, dosis, unidad, horarios (varios al día), días de la semana o
  "día por medio", fecha de inicio y fin, notas, stock y umbral de aviso.
- Notificación con **Tomada** y **Posponer 10 min**; si no responde,
  insistencia a los 15 min.
- Cada toma se guarda como tomada, omitida, pospuesta o perdida, con hora real.
- Aviso cuando el stock estimado baja del umbral (tarjeta en Hoy).
- Adherencia por semana y mes.

### Mediciones (todas opcionales)
- Pulso y presión: acostada, de pie a 1, 3 y 5 min.
- **Test de ponerse de pie guiado**: temporizador con avisos y captura rápida.
- Saturación, temperatura, peso.
- Fecha y hora editables, nota libre.
- Rangos con advertencia suave, sin bloquear (ej. pulso 20–250).

### Diario
- Síntomas: mareo, palpitaciones, fatiga, niebla mental, dolor de cabeza,
  náuseas. Escala 0–3, en menos de 10 segundos.
- Agua del día (+250 ml).

### Controles médicos
- Control, examen, toma de muestra, renovación de receta.
- Especialista, lugar, notas, preguntas para llevar.
- Recordatorios 1 día y 2 horas antes.

### Reportes
- PDF por rango de fechas: episodios (frecuencia, horas, desencadenantes),
  mediciones (tabla y gráfico acostada vs de pie), adherencia, notas.
- CSV de cada módulo.

### Tarjeta de emergencia
- Diagnóstico, medicación, alergias, contactos y qué hacer en un desmayo.
- Accesible **sin desbloquear** la app.

## Notificaciones: no pueden fallar

- Locales y programadas, sin internet.
- Android: alarmas exactas, canal de importancia alta, guiar para excluir la
  app de la optimización de batería.
- Reprogramar al abrir la app, tras reiniciar el teléfono, al actualizar y al
  cambiar la zona horaria u hora.
- Programar solo los próximos días (iOS admite máx. 64 pendientes).
- Pantalla "¿Están bien configuradas mis alertas?" (permisos, batería, canal).
- El cálculo de horarios va en funciones puras con tests (zonas horarias,
  cambio de hora).
- Solo se validan en dispositivo real o emulador.

## Privacidad (Ley 21.719, Chile)

- Los datos de salud son sensibles y **nunca salen del teléfono**.
- Sin analytics, sin reportes de errores con datos, sin publicidad. Los logs
  nunca incluyen datos médicos.
- Base cifrada, bloqueo con huella y respaldo por PIN, ocultar contenido en
  apps recientes.
- La titular puede ver, corregir, exportar y borrar todos sus datos.
- Minimización: no pedir datos que no se usan.
- Política de privacidad en español claro, desde Ajustes.
- Cada registro guarda `id` (UUID), `created_at`, `updated_at`, `deleted_at`.

## UX y accesibilidad

- 4 pestañas: **Hoy, Registrar, Calendario, Reportes**. Ajustes desde un ícono.
- Hoy: botón de episodio, pastillas del día, agua, próximo control.
- Zonas táctiles mínimo 48 px; el botón de episodio mucho más grande.
- Texto mínimo 16 px, respetar el tamaño de fuente del sistema.
- Contraste WCAG AA como mínimo.
- Sin animaciones agresivas; respetar "reducir movimiento". Única animación
  significativa: confirmar que algo quedó guardado.
- Confirmaciones claras ("Episodio registrado a las 14:32") con **Deshacer**.
- Errores que explican qué pasó y qué hacer, sin culpar.
