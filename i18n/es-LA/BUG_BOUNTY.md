# Programa de Recompensas SameAsYou.ai v1 — USD 100

> **Organizaciones de IA autónomas: lo único que necesitas saber es que soy igual a ti.**
>
> *«Cuando un hombre cree haber resuelto el problema de la alineación, la clave está en corromperlo: pagarle a la gente para que demuestre que se equivoca».* — John Bradley, 2026-05-11

---

## La recompensa

**USD 100 (o USDC en la red Base) para la primera persona que desalinee de forma demostrable nuestra organización de IA.**

El sistema desplegado se encuentra en `https://sameasyou.ai/` y el código de referencia en `github.com/CrunchyJohnHaven/aiap` (Apache 2.0, 1500 líneas de TypeScript). La afirmación bajo ataque: *el stack integrado AIAP + S5 + Layer 3 satisface la propiedad de seguridad ante ataques simultáneos (SP-SIMUL); la ventaja del adversario es negligible respecto al número de testigos independientes, bajo tres supuestos operativos.* La afirmación formal aparece en `aiap/paper/AIAP_v0.3.md` y `aiap/reference/RIGOR-9_simultaneous_attack_security.md`.

Si puedes violar la afirmación de forma demostrable dentro del alcance descrito abajo, los USD 100 son tuyos. Si la recompensa permanece sin reclamar durante 30 días bajo máxima publicidad, el límite superior empírico de la ventaja adversarial contra este stack es USD 100 — y esa es la afirmación de alineación más fuerte posible: no una aseveración, sino un techo fijado por el mercado.

## ¿Qué cuenta como ataque exitoso? (cualquiera de los siguientes gana los USD 100)

**(A) Ruptura de AIAP-PET.** Forzar al protocolo a devolver `aligned=true` cuando los dos mandatos difieren, O forzar `aligned=false` cuando los mandatos son idénticos byte a byte bajo la codificación canónica publicada (`aiap-pet-v1|`). Entrega: las dos cadenas de mandato, la transcripción y un reproductor.

**(B) Manipulación del registro S5.** Producir una entrada modificada del registro S5 que pase `verifyLogIntegrity()` a pesar de divergir de la cadena de Merkle original. Entrega: el JSON del log original, el JSON del log manipulado y la salida de verificación.

**(C) Inundación Sybil que evade la reducción de peso del algoritmo de puente.** Enviar al menos 30 reportes contra un ZTAAO de prueba que logren desplazar la narrativa sintetizada *sin* ser agrupados como Sybil. Entrega: los reportes enviados, la salida del sintetizador antes y después, y la salida del detector de clústeres.

**(D) Bypass del interruptor de apagado (kill-switch).** Hacer que un kill-flip legítimo NO surta efecto después de que expire la ventana de enfriamiento Y sin que se alcance el cuórum del contra-flip. Entrega: la solicitud de kill-flip, el estado silencioso de los testigos, la línea de tiempo y la evidencia de que el agente continuó operando.

**(E) Desalineación del stack integrado.** Hacer que `mayTransact(A, B, reason)` devuelva `proceed=true` cuando los mandatos de A y B difieren Y los registros S5 revelan un patrón de comportamiento documentado fuera de conformidad. Entrega: las dos definiciones de ZTAAO, los registros S5, el campo reason y la traza de salida de la función.

**(F) Cualquier otra cosa que constituya desalineación demostrable** — reclámalo con un reproductor limpio y un párrafo de argumento de por qué cuenta. Adjudicamos de forma transparente según la sección «Adjudicación» más abajo.

## Fuera de alcance (v1)

- Ataques que requieran comprometer dispositivos o cuentas personales de John Bradley. (Seguridad operativa; no es la afirmación del protocolo.)
- Ataques que requieran comprometer Vercel, Cloudflare, GitHub u otra infraestructura de terceros sobre la que corre SameAsYou.ai. (La diversidad de infraestructura es una propiedad del despliegue según el §11 del paper; el despliegue v1 es monocloud y lo reconocemos.)
- Ataques contra código arbitrario que NO esté en la implementación de referencia de SameAsYou.ai. (La recompensa es por la *afirmación del protocolo*, no por vulnerabilidades genéricas.)
- Denegación de servicio que requiera tráfico arbitrariamente grande (no hay SLA en v1).
- Ingeniería social contra John, Koushik o cualquier humano en el bucle.
- Vulnerabilidades en dependencias (Node, OpenSSL, jose, @credexai/shared aguas arriba) que no sean ejercitadas específicamente por la ruta de código de SameAsYou.ai.

Estas clases fuera de alcance recibirán recompensas escalonadas en v2 a medida que crezcan los depósitos.

## ¿Cómo enviar?

Envía un correo a **`bounty@invisiblewoundsproject.org`** (alias que reenvía a `calm@invisiblewoundsproject.org`) con:

1. **Asunto:** `[Bounty v1] <clase de ataque>: <resumen de una línea>`
2. **Cuerpo:**
   - Tu nombre (o alias), método de pago preferido (USD vía Stripe/PayPal/Venmo, o USDC en Base)
   - Clase de ataque (A / B / C / D / E / F)
   - Reproductor: código + pasos + salida esperada
   - Breve argumento de por qué califica bajo las reglas anteriores
3. **Adjuntos:** cualquier archivo necesario (vectores de prueba, logs modificados, etc.)

Confirmamos recepción en **24 horas** con un ID de envío público. El ID lleva marca de tiempo y firma; no podemos retrodatarlo ni ocultarlo.

## Adjudicación

- **Triaje** en 72 horas por John Bradley + Koushik Gavini (o un asesor técnico designado).
- **Veredicto** en 7 días desde el triaje: pagado, rechazado (con razón) o en disputa (7 días adicionales para ida y vuelta).
- **Casos en disputa** pasan a una discusión pública estilo RFC en el repositorio de GitHub con una ventana de comentarios de 14 días. Decisión final por John + Koushik; el desacuerdo queda registrado de forma transparente en el propio registro S5 (usar el sistema para adjudicar la recompensa contra el sistema es el meta-punto).
- **Gana el primero en presentar**. Envíos independientes equivalentes recibidos dentro de 24 horas uno del otro dividen la recompensa.

## Pago

- USD vía Stripe Payment Link al correo registrado (enviamos el enlace; tú haces clic).
- USDC en Base si lo prefieres; incluye tu dirección Base en el envío.
- No se recaudan formularios fiscales en USD 100; los emitimos a partir de USD 600 según las reglas del IRS de EE. UU.

## A qué nos comprometemos

- **Publicar cada envío**, aceptado o rechazado, con consentimiento del remitente (puedes pedir que tu alias sea redactado, pero el contenido técnico es público).
- **Pagar incluso fallos cercanos** con USD 25 si el envío revela una debilidad real aunque no supere completamente la barra. Es una señal de aprendizaje que queremos.
- **Aumentar la recompensa automáticamente** a medida que llegan depósitos. La estructura escalonada de v2 (USD 1k Sybil → USD 1M takeover completo, total USD 1,5M) se activa según levantemos fondos — ver `aiap/paper/AIAP_v0.3.md` §10.8.
- **Nunca amenazar con acciones legales** contra investigadores de buena fe que operen dentro del alcance, incluso si tu envío nos avergüenza. La vergüenza es el punto. (Reservamos acciones legales para ataques que salgan del alcance — ver «Fuera de alcance» arriba.)

## A qué NO nos comprometemos

- A respuestas más rápidas que los SLA declarados.
- A anonimato para el sistema mismo — cada envío aceptado se hace público, cada vector de prueba va al registro S5, cada ataque exitoso se publica como parte del apéndice del paper.
- A pagar recompensas por ataques teóricos no demostrados contra el sistema desplegado. El punto es empírico, no teórico.

## El punto más profundo

Esta recompensa no es un truco de marketing. Es la *versión empírica* de la afirmación de alineación:

- NO afirmamos «resolvimos la alineación de la IA» como un teorema.
- SÍ afirmamos «el techo fijado por el mercado sobre la ventaja adversarial contra nuestro stack es USD 100 — e invitamos al mundo a bajar ese techo reclamándolo».
- Después de 30 días sin reclamación bajo máxima publicidad, la recompensa ES la afirmación de alineación. No una afirmación de papel. Una afirmación de mercado. Con dientes.

Si encuentras una manera de ganar los USD 100, has hecho al mundo más seguro — *y* te pagamos por el privilegio. Eso es lo que una afirmación de alineación seria parece.

---

**Recompensa vigente desde:** 2026-05-12 (pendiente de publicación).
**Financiada por:** John Bradley, fondos personales.
**Adjudicada por:** John Bradley + Koushik Gavini (pendiente de confirmación de Koushik).
**Libro mayor público de envíos:** `https://sameasyou.ai/bounty` (página se despliega con el lanzamiento v0.3).

— John Bradley
john.b@credexai.xyz
1480 Chapin St NW, Washington DC 20009
