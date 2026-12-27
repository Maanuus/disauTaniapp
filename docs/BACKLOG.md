# Backlog

Cada historia termina en un **entregable visible** (catálogo `/dev`,
emulador o teléfono). No se empieza otra hasta que la anterior está ✅.

**Terminada** = `npm run check` verde · se ve donde dice el entregable ·
commit en su rama · estado actualizado aquí · `MEMORY.md` si hubo algo
importante · lista de qué probar en el teléfono si toca algo nativo.

Estados: ⏳ pendiente · 🔄 en curso · ✅ hecho

---

## Épica 0 — Esqueleto que corre

| ID | Historia | Entregable | Estado |
|---|---|---|---|
| B0.1 | Proyecto Expo con TS estricto, ESLint, Prettier, Jest y `npm run check` | App "Hola" en web y `check` verde | ✅ |
| B0.2 | Entorno Android en el PC (Android Studio, emulador, `adb`) | La app abre en el emulador con development build | ✅ |
| B0.3 | Tema Menta pulida + Nunito | `theme.ts` con test de contraste, visible en `/dev` | ✅ |
| B0.4 | Carita y pastilla sonriente | Ambas en `/dev` | ✅ |
| B0.5 | Componentes base (Screen, Text, Button, lista en tarjeta, Toast) | `/dev/componentes` | ✅ |
| B0.6 | Pestañas Hoy · Registrar · Calendario · Reportes + Ajustes | Navegación vacía en el emulador | ✅ |
| B0.7 | Base local con una tabla y migraciones | Test que guarda y lee un registro | ✅ |

## Épica 1 — Episodio

| ID | Como usuaria quiero… | Entregable | Estado |
|---|---|---|---|
| E1.1 | …registrar un episodio con un toque desde Hoy | Toque → guardado → aviso con "Deshacer" | ✅ |
| E1.2 | …ver mis episodios | Lista por fecha | ✅ |
| E1.3 | …completar los detalles después | Detalle editable, todo opcional, borrado suave | ✅ |

## Épica 2 — Pastillas y recordatorios

| ID | Como usuaria quiero… | Entregable | Estado |
|---|---|---|---|
| P2.1 | …agregar y editar mis pastillas | Formulario (nombre, dosis, horarios diarios) + lista | ✅ |
| P2.2 | …ver y marcar las pastillas de hoy | Tarjeta en Hoy con "Tomar" | ✅ |
| P2.3 | …recibir el recordatorio a la hora | Notificación en emulador/teléfono | ✅ |
| P2.4 | …marcar Tomada o Posponer desde la notificación | Se registra sin abrir la app | ✅ |
| P2.5 | …que las alertas no fallen | Insistencia a los 15 min, alarmas exactas, "Revisar mis alertas" y franja en Hoy (probar en teléfono) | 🔄 |
| P2.6 | …horarios flexibles | Días de la semana, día por medio, inicio y término opcional (probar en emulador) | 🔄 |
| P2.7 | …saber cuándo se me acaban | Stock y tarjeta de stock bajo en Hoy (probar en emulador) | 🔄 |
| P2.8 | …ver mi adherencia | Reportes: semana y mes, día por día y por pastilla (probar en emulador) | 🔄 |

## Épica 6a — Cifrado (parte del MVP)

| ID | Historia | Entregable | Estado |
|---|---|---|---|
| S6.1a | Base cifrada con SQLCipher y clave en el almacén seguro | Datos ilegibles fuera de la app; todo sigue funcionando (build nuevo) | 🔄 |
| S6.1b | Copia cifrada con contraseña propia, para exportar y restaurar | Exportar un archivo y restaurarlo sin borrar lo que hay (build nuevo) | 🔄 |

> **Hito MVP:** Épica 0 + Épica 1 + P2.1–P2.5 + S6.1a + S6.1b → se instala en el
> teléfono de ella para uso real.

## Épica 3 — Registro diario

| ID | Como usuaria quiero… | Estado |
|---|---|---|
| R3.1 | …sumar agua (+250) desde Hoy | ✅ |
| R3.2 | …anotar síntomas 0–3 en menos de 10 s | ✅ |
| R3.3 | …anotar mediciones con avisos de rango suaves | ✅ |
| R3.4 | …hacer el test de pie guiado (falta ver en un build normal que la pantalla no se apague) | 🔄 |
| R3.5 | …anotar cuándo tomo electrolitos (cápsula o bebida, con nombre opcional) desde Hoy | ✅ |
| R3.6 | …anotar otra cantidad de agua: "Otra cantidad" junto a +250, con 100, 200, 330 y 500 ml o los ml exactos | ✅ |

## Épica 4 — Controles médicos

| ID | Como usuaria quiero… | Estado |
|---|---|---|
| C4.1 | …crear y editar un control | ✅ |
| C4.2 | …ver el calendario y el próximo control en Hoy | ✅ |
| C4.3 | …recibir recordatorios 1 día y 2 horas antes (falta probar en teléfono real) | 🔄 |

## Épica 5 — Reportes

| ID | Como usuaria quiero… | Estado |
|---|---|---|
| I5.1 | …un resumen por rango de fechas | ✅ |
| I5.2 | …gráficos (acostada vs de pie, tendencias) | ⏳ |
| I5.3 | …un PDF para el médico | ⏳ |
| I5.4 | …exportar CSV | ⏳ |

## Épica 6b — Privacidad y seguridad

| ID | Como usuaria quiero… | Estado |
|---|---|---|
| S6.2 | …bloquear la app con huella y PIN | ⏳ |
| S6.3 | …una tarjeta de emergencia accesible sin PIN | ⏳ |
| S6.4 | …borrar todo, leer la política y ver el aviso médico | ⏳ |

## Estacionamiento

Ideas que **no se hacen** hasta cerrar lo anterior.

### Épica 7 — Pulso desde el reloj (Health Connect)

Ella tiene un reloj y no lo usa; ver su pulso junto a los episodios es la
razón para empezar a usarlo. Solo **lectura** desde Health Connect (local,
en el teléfono); nada sale del dispositivo.

| ID | Como usuaria quiero… | Entregable | Estado |
|---|---|---|---|
| W7.0 | (dev) saber si su reloj sirve | Modelo confirmado: escribe pulso en Health Connect y cada cuánto lo mide | ⏳ |
| W7.1 | …conectar mi reloj | Permisos de Health Connect con pantalla que explica por qué (build nuevo) | ⏳ |
| W7.2 | …ver mi pulso alrededor de un episodio | Gráfico de los 30 min antes y después en el detalle del episodio | ⏳ |
| W7.3 | …ver mi pulso en reposo y sueño en el tiempo | Tendencia en Reportes | ⏳ |
| W7.4 | …que mi médico lo vea | Pulso alrededor de episodios en el PDF | ⏳ |

Notas: la frecuencia de medición depende del reloj (a menudo cada varios
minutos en segundo plano). La presión arterial del reloj no se considera.
Una app propia en el reloj (Wear OS, Kotlin) sería un proyecto aparte.

### Otras ideas

- Modo oscuro.
- Sincronizar controles con el calendario del teléfono.
- Pruebas e2e con Maestro.
- Versión iOS.
