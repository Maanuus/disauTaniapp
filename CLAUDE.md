# CLAUDE.md

App móvil personal (Expo + TypeScript) para registrar disautonomía:
episodios, pastillas, mediciones, controles y reportes. La usa **una sola
persona**, todo local en el teléfono, sin servidor. Es la v2, escrita desde
cero; la v1 (`../disauTaniapp`) es solo referencia de lectura.

## Al empezar cada sesión

1. Leer `MEMORY.md` (estado y decisiones).
2. Mirar en `docs/BACKLOG.md` la historia 🔄 en curso o la siguiente ⏳.
3. Trabajar **una historia a la vez**, en su propia rama.
4. Revisar la lista de skills y cargar las que apliquen antes de escribir:
   `ponytail` en todo código (el cambio más chico que resuelve), `frontend-design`
   y `expo-design-system` en lo visual, `expo-router` en navegación.

## Documentos

- `docs/PRODUCTO.md`: qué debe hacer la app (requisitos, privacidad, avisos).
- `docs/DISENO.md`: guía visual Menta pulida. Única fuente de diseño.
- `docs/BACKLOG.md`: historias, entregables y estado.
- `MEMORY.md`: estado, decisiones con su porqué y trampas conocidas.

## Flujo de una historia (ODD)

1. Acordar el **entregable visible** y cómo se prueba.
2. Lógica pura primero, con su test.
3. Si es visual: componente en el catálogo `/dev` con datos de ejemplo.
   Al diseñar, usar las skills `frontend-design` y `expo-design-system`
   para proponer mejoras sobre `docs/DISENO.md`; la guía es la base, no un
   techo. Los cambios a la guía se consultan antes de aplicarlos.
4. Conectar datos y probar en emulador (o teléfono si es nativo).
5. `npm run check` verde → commit(s) pequeños → marcar ✅ en el backlog.
6. Explicar en pocas líneas el código nuevo y cómo funciona.
7. Actualizar `MEMORY.md` **solo** si hubo una decisión o trampa importante.

## Reglas

- **Todo en español de Chile:** textos de la app, comentarios, nombres de
  variables, funciones, tipos, archivos, carpetas, tablas y columnas, ramas,
  mensajes de commit, títulos y descripciones de PR y respuestas en el PR.
  Excepciones: lo que imponen las librerías y convenciones (el prefijo `use`
  de los hooks, los campos de auditoría `createdAt`, `updatedAt` y `deletedAt`, `index` y `_layout` de Expo Router, el tipo de Conventional
  Commits, las APIs de terceros).
- Conventional Commits con el tipo en inglés y el resto en español
  (`feat(episodios): registrar episodio con un toque`). Nunca commitear en
  `main`: rama `story/<id>-<tema>`.
- **No agregar funcionalidades fuera de la historia actual.** Ideas nuevas →
  sección "Estacionamiento" del backlog.
- **Una dependencia por historia**, y solo si hace falta. Anotar el porqué en
  `MEMORY.md`. Si es nativa o toca `app.json`, avisar que hace falta un build
  nuevo y qué probar.
- Antes de usar una API de una librería, revisar su documentación actual
  (versiones de Expo cambian seguido). No inventar APIs.
- Lógica (horarios, adherencia, estadísticas, validaciones) en funciones
  puras con tests. Las pantallas solo conectan datos y componentes.
- Colores, tamaños y fuentes salen del tema; nunca escritos a mano.
- Lo específico de Android va aislado (`*.android.ts` o `Platform.OS`), para
  que iOS sea posible después.
- Nada de datos de salud en logs, analytics ni servicios remotos.
- Ante una decisión de diseño o producto, preguntar en vez de asumir.

## Comandos

- `npm run web`: la app en el navegador (diseño y catálogo `/dev`).
- `npm run check`: tipos + ESLint + Prettier + Jest. Debe quedar verde.
- `npm test`: solo Jest. `npm run format`: ordena el formato.
- `npx expo install <paquete>`: instalar dependencias (versión compatible
  con el SDK). Si las deja en `dependencies` y son de desarrollo, moverlas.

## Modelos

- **Opus 5.5 para pensar:** acordar el entregable de una historia, diseño,
  decisiones de producto y depurar problemas difíciles.
- **Sonnet 5.5 o Haiku 5.5 para ejecutar:** escribir código y tests, aplicar
  formato, tareas mecánicas y subagentes de búsqueda o lectura. Son más
  rápidos y baratos.
- Si una tarea de ejecución se complica (varios intentos fallidos o una
  decisión de diseño), volver a Opus en vez de insistir.
