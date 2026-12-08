# Guía de diseño — Menta pulida

Única guía visual de la app. La referencia visual de la v1 es la dirección
**A · Menta pulida** de su catálogo (`../disauTaniapp/src/dev/directions/menta.tsx`);
en la v2 se reconstruye en el catálogo `/dev` (historias B0.3–B0.5).

> **Abierta a retoques.** Esta guía es el punto de partida, no la versión
> final. En cada historia visual se usan las skills `frontend-design` y
> `expo-design-system` para buscar mejoras; si una mejora cambia la guía, se
> consulta primero y luego se actualiza este archivo.

## Personalidad

- **Calma, claridad, amabilidad.** La usa alguien que puede estar mareada.
  Nada clínico, nada ruidoso.
- **Un solo protagonista por pantalla.** En Hoy es el botón rosado "Me
  desmayé". Todo lo demás es silencioso.
- **Agrupar, no repetir.** Una tarjeta blanca con filas separadas por líneas,
  en vez de muchas tarjetas iguales.
- **Secciones con título** ("Pastillas de hoy", "Agua") para que se lea de un
  vistazo.
- **Acciones a un toque, al lado del dato** ("Tomar" junto a la pastilla,
  "+250" junto al agua).
- Sin sombras duras, sin degradados, sin bordes negros. Profundidad por
  contraste `surface` sobre `bg`.

## Colores

Fuente en código: el módulo de tema (B0.3), con test de contraste.

| Token | Hex | Uso |
|---|---|---|
| `bg` | `#EEF7F4` | Fondo de pantalla |
| `surface` | `#FFFFFF` | Tarjetas, barra inferior, modales |
| `mint` | `#D3F1EA` | Botones suaves, pestaña activa, chips |
| `mintDeep` | `#BFE8DE` | Superficie menta secundaria |
| `mintStrong` | `#2E8C7E` | Relleno de progreso (**nunca texto**) |
| `teal` | `#247568` | Íconos, enlaces, texto de acento |
| `ink` | `#16403F` | Texto principal |
| `inkSoft` | `#4E6E6C` | Texto secundario |
| `inkMuted` | `#6B8C89` | Íconos inactivos, deshabilitado |
| `line` | `#E1ECE9` | Separadores dentro de tarjetas |
| `alert` | `#FFC2C7` | Botón de episodio |
| `alertInk` | `#5B1A24` | Texto sobre rosa |
| `warning` / `warningInk` | `#FFF1DB` / `#8A4B00` | Avisos suaves (atrasada, stock bajo) |

Reglas:
- El rosa es **solo** para el episodio y alertas reales.
- Nunca comunicar algo solo con color: siempre ícono o texto.
- Texto mínimo AA (4,5:1). Si algo no cumple, oscurecer el texto.
- Tema único claro por ahora. Modo oscuro: estacionamiento del backlog.

## Tipografía

**Nunito** (`font.regular/semibold/bold/extrabold` en `@/theme`).

| Rol | Tamaño | Peso |
|---|---|---|
| Título de pantalla | 34 | 800 |
| Botón de episodio | 30 | 800 |
| Título de sección | 18 | 700 |
| Valor / nombre | 17–18 | 700 |
| Cuerpo | 16 | 400 |
| Etiqueta | 14–15 | 600 |

Mínimo 14 px. Solo mayúscula inicial. Respetar el tamaño de fuente del
sistema.

## Forma y espacio

- Padding de pantalla 20; separación entre bloques 12; antes de un título de
  sección 20.
- Radios: botón de episodio 32, tarjetas 24, botones 18, chips/pastillas 999.
- Zonas táctiles mínimo 48 × 48 (filas de lista 72 de alto). El botón de
  episodio mide al menos 140 de alto.
- Íconos Lucide, trazo 2, 24 px (28 en el botón de episodio), color `teal`.

## Patrones

- **Botón de episodio:** tarjeta `alert` a todo el ancho con la carita y
  "Me desmayé · Un toque y queda guardado". Debajo, "Casi me desmayo" como
  enlace subrayado en `alertInk`.
- **Lista en tarjeta:** `surface`, radio 24, filas de 72 con separador `line`.
  Nombre en `ink` negrita, detalle en `inkSoft` (hora · dosis).
- **Acción suave:** botón `mint` con texto `ink`. Si es urgente (atrasada),
  `warning` con texto `warningInk`.
- **Hecho:** ✓ + "Tomada" en `teal`, sin botón.
- **Progreso:** barra de 10 px, pista `mint`, relleno `mintStrong`.
- **Confirmación:** aviso oscuro (`ink`) abajo, "Episodio registrado a las
  14:32" + "Deshacer" en `mint`. Es la única animación significativa.
- **Barra inferior:** `surface`, la pestaña activa con píldora `mint`.

## Voz

Español de Chile, cálido y sobrio. Frases cortas, verbos activos. Errores
que explican qué pasó y qué hacer, sin culpar.
