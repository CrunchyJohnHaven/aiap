# SameAsYou.ai — Resumen de Prensa (español, LATAM)

> **Dónde publicarlo:** comunidades hispanohablantes de ciberseguridad en LATAM — DragonJAR (Colombia), Ekoparty (Argentina), Navaja Negra (España, secundario), grupos Telegram regionales como @hackersgt y @seguridadinformatica_es; foros como Underc0de y subreddits r/ciberseguridad y r/hispagatos. Para audiencias de política de IA y academia, considerar publicación en medios como Xataka (sección IA), Hipertextual y newsletters de profesores universitarios de criptografía en UNAM, UBA y Universidad de Chile.

## El lanzamiento

SameAsYou.ai es una implementación de referencia funcional de AIAP (el Protocolo de Alineación de Organizaciones de IA): un stack de protocolo de código abierto que permite a dos organizaciones de IA autónomas probar criptográficamente que sus mandatos son idénticos byte a byte *sin revelar los mandatos mismos*. La versión 0.3 se lanza públicamente el 2026-05-12 en `https://sameasyou.ai/`, con el código de referencia completo (1500 líneas de TypeScript, Apache 2.0) en `github.com/CrunchyJohnHaven/aiap`.

## La cuña

Cada afirmación de alineación de IA publicada hasta hoy ha sido una aseveración teórica — un paper, un benchmark, una transcripción de red team — y cada una ha sido rota tarde o temprano bajo escrutinio. AIAP invierte la carga de la prueba: en lugar de afirmar alineación, despliega un protocolo, un sistema en producción y una recompensa de USD 100 que paga a cualquiera que desalinee el stack de forma demostrable. El punto es empírico, no teórico: si la recompensa permanece sin reclamar durante 30 días bajo máxima publicidad, el techo fijado por el mercado sobre la ventaja adversarial es USD 100 — y esa es una afirmación de alineación más fuerte que cualquier paper.

## La recompensa

**USD 100 (o USDC en la red Base) para el primer investigador que desalinee de forma demostrable el sistema desplegado.** Hay seis clases de ataque dentro de alcance: (A) romper la prueba de igualdad privada de AIAP; (B) manipular el registro encadenado por Merkle de S5; (C) inundar el algoritmo de puente con Sybils sin ser agrupado; (D) eludir el interruptor de apagado; (E) hacer que la función integrada `mayTransact()` apruebe una transacción entre agentes con mandatos divergentes; (F) cualquier otra cosa que constituya desalineación demostrable. Los envíos van a `bounty@invisiblewoundsproject.org`. La estructura escalonada de v2 — con un total de USD 1,5M y hasta USD 1M por takeover completo — se activa a medida que llegan los depósitos. Los fallos cercanos pagan USD 25. Cada envío aceptado se hace público; el sistema se adjudica a sí mismo en su propio registro S5.

## Las tres URL en vivo

- `https://sameasyou.ai/` — el sistema de referencia desplegado
- `https://github.com/CrunchyJohnHaven/aiap` — la base de código abierto (Apache 2.0)
- `https://sameasyou.ai/bounty` — el libro mayor público de envíos de recompensa

## Por qué importa

La mayoría del trabajo de seguridad de IA le pide al mundo confiar en una afirmación. AIAP le pide al mundo romper una y paga por el privilegio. Si el protocolo sobrevive, la supervivencia misma es la evidencia. Si cae, el mundo es más seguro y al investigador que lo rompió se le paga. No existe jugada perdedora para el público; solo existe un techo más fuerte o más débil sobre la ventaja adversarial. Eso es lo que parece una afirmación de alineación seria — no un paper, sino un mercado con dientes.

Invitamos a las comunidades globales de ciberseguridad, criptografía e investigación en seguridad de IA a participar. Investigadores de cualquier jurisdicción pueden enviar; el pago se realiza en USD vía Stripe/PayPal/Venmo o en USDC sobre la red Base. Los investigadores de buena fe que operen dentro del alcance están explícita y formalmente protegidos contra acciones legales.

John Bradley · john.b@credexai.xyz · 2026-05-12
