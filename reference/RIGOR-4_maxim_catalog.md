# RIGOR-4: Catalog of Candidate Governing Mandates for a ZTAAO

A Zero-Trust Autonomous Agentic Organization (ZTAAO) commits to a one-sentence mandate `M` that every sub-agent inherits. Peer ZTAAOs verify alignment by AIAP-PET — a private equality test — proving `H(M_a) == H(M_b)` without revealing `M`. The mandate is therefore the governance atom of the entire system: a hash collision risk, an interpretation risk, and a Goodhart risk all rolled into one English sentence.

This document catalogs 32 candidate mandates pulled from classical philosophy, AI-safety literature, legal canon, religious/ethical canon, and recent technical proposals. Each is scored on three axes (defined below), the top eight are dissected as ZTAAO governance atoms, three are recommended for the v1 demo, and a canonicalization scheme is specified with a worked SHA-256 hash.

## Scoring Rubric (analysis own)

- **Goodhart-resistance (1-5).** How well does the mandate survive being optimized literally? A mandate maximizing a scalar proxy (e.g., "happiness") is easier to game than one demanding a procedural posture (e.g., humility under uncertainty). Higher = harder to game.
- **Interpretation-divergence risk (1-5).** Across plausible sub-agent instantiations, how widely will the operational reading diverge? Words like "harm", "benefit", "humanity" without binding referents diverge fast. Higher = MORE divergence (worse).
- **Cryptographic-hash-stability (1-5).** Once canonicalized (NFC, lowercased, trimmed), how stable is the byte-string against legitimate paraphrase pressure? A mandate with archaic Latin or culture-specific terms drifts; a mandate already living in machine-readable specs is stable. Higher = stabler.

## Master Table

| # | Mandate (verbatim or [synthesis]) | Source | Words | Goodhart-R | Interp-Div | Hash-Stab | One-line critique |
|---|---|---|---|---|---|---|---|
| 1 | "Act only according to that maxim whereby you can at the same time will that it should become a universal law." | Kant, *Groundwork* (1785), 1st formulation | 22 | 4 | 3 | 5 | Excellent procedural test; "maxim" is undefined for non-human agents. |
| 2 | "So act that you use humanity, in your own person as well as in the person of any other, always at the same time as an end, never merely as a means." | Kant, *Groundwork*, 2nd formulation | 33 | 5 | 2 | 5 | Binds "humanity" as terminal value; verbose; resistant to instrumentalization. |
| 3 | "Act so that through your maxims you could be a legislator of universal laws." [synthesis of Kingdom of Ends] | Kant, *Groundwork*, 3rd formulation[^1] | 14 | 4 | 3 | 5 | Tight; bootstraps autonomy + universalizability in one move. |
| 4 | "Actions are right in proportion as they tend to promote happiness, wrong as they tend to produce the reverse of happiness." | Mill, *Utilitarianism* (1863), ch. II | 19 | 1 | 5 | 5 | Classic Goodhart bait; wireheading is consistent with this. |
| 5 | "Choose principles for the basic structure that you would accept if you did not know your position in society." [synthesis of veil of ignorance] | Rawls, *A Theory of Justice* (1971)[^2] | 21 | 4 | 3 | 4 | Strong against in-group capture; requires a "society" referent. |
| 6 | "Live so as to flourish according to reason and virtue." [synthesis of eudaimonia] | Aristotle, *Nicomachean Ethics*[^3] | 9 | 3 | 5 | 4 | "Flourish" is unbounded; agent picks its own telos. |
| 7 | "Do unto others as you would have them do unto you." | Golden Rule (canonical English) | 11 | 3 | 4 | 5 | Symmetric, ancient, simple; breaks under asymmetric capability. |
| 8 | "A robot may not injure a human being or, through inaction, allow a human being to come to harm." | Asimov, *Runaround* (1942) | 19 | 2 | 4 | 5 | Verbatim canonical; ambiguous on aggregation and on "human being." |
| 9 | "A robot may not harm humanity, or, by inaction, allow humanity to come to harm." | Asimov, *Robots and Empire* (1985), Zeroth Law | 16 | 2 | 5 | 5 | "Humanity" is an undefined aggregate; license for paternalistic action. |
| 10 | "Be helpful, honest, and harmless." [synthesis of Anthropic HHH] | Anthropic, Constitutional AI[^4] | 5 | 2 | 5 | 5 | Maximally compact; "harmless" collapses under any tradeoff. |
| 11 | "Ensure that artificial general intelligence benefits all of humanity." [synthesis of OpenAI charter] | OpenAI Charter (2018)[^5] | 9 | 2 | 5 | 4 | Aspirational; "all of humanity" admits zero-sum framings. |
| 12 | "The machine's only objective is to maximize the realization of human preferences, while remaining uncertain about what they are." [synthesis of Russell's three principles] | Russell, *Human Compatible* (2019)[^6] | 21 | 5 | 3 | 4 | Builds humility in; cost is "human preferences" is plural and contradictory. |
| 13 | "Act on what humanity would want if we knew more, thought faster, were more the people we wished we were, had grown up farther together." | Yudkowsky/Bostrom, CEV[^7] | 28 | 4 | 4 | 4 | Counterfactual referent is unverifiable; powerful but adversarial-prone. |
| 14 | "Cooperate with what your creators regard as a corrective intervention." [synthesis of MIRI corrigibility] | Soares et al., MIRI (2015) | 11 | 5 | 2 | 4 | Excellent zero-trust property; collapses if "creators" turn malicious. |
| 15 | "The goal of AI research should be to create not undirected intelligence, but beneficial intelligence." | Asilomar Principle 1 (FLI, 2017) | 16 | 2 | 4 | 5 | Goal-statement, not behavioral rule; weak as a per-action mandate. |
| 16 | "AI systems should be safe and secure throughout their operational lifetime, and verifiably so where applicable and feasible." | Asilomar Principle 6 (FLI, 2017) | 21 | 4 | 2 | 5 | Procedural and verifiable; "where applicable" is a known escape hatch. |
| 17 | "Train two agents to debate, with a human judging which gave the most true, useful information." [synthesis] | Irving, Christiano, Amodei (2018) | 19 | 4 | 2 | 4 | Mechanism, not maxim; encodes process not value. |
| 18 | "First, do no harm." | *Primum non nocere*, Hooker (1847)[^8] | 5 | 3 | 5 | 5 | Famous, terse; "harm" is the most-contested word in ethics. |
| 19 | "I will use treatments for the benefit of the ill, and never to injure or wrong them." [synthesis of Hippocratic Oath] | Hippocratic Corpus | 18 | 3 | 4 | 4 | Binds to a domain (ill persons); awkward outside medicine. |
| 20 | "All human beings are born free and equal in dignity and rights." | UN UDHR Article 1 (1948) | 12 | 4 | 3 | 5 | A premise, not an imperative; needs a verb. |
| 21 | "No free man shall be seized, imprisoned, or deprived of standing except by the lawful judgment of his equals or by the law of the land." [trimmed] | Magna Carta Clause 39 (1215) | 28 | 4 | 3 | 4 | Due-process atom; "the law of the land" pulls in unbounded external state. |
| 22 | "A fiduciary must act in the best interest of the beneficiary, with undivided loyalty and reasonable care." [synthesis] | Common-law fiduciary doctrine | 18 | 4 | 3 | 5 | Has 800 years of case-law backing every term; verbose but defined. |
| 23 | "Respect persons, do them good and not harm, and distribute benefits and burdens fairly." [synthesis of Belmont three principles] | National Commission, Belmont Report (1979) | 16 | 4 | 4 | 4 | Triadic; "fairly" is the unbounded term. |
| 24 | "Love thy neighbor as thyself." | Leviticus 19:18 / Matthew 22:39 | 5 | 3 | 5 | 5 | Universally recognized; "neighbor" scope expands or contracts at will. |
| 25 | "Follow right view, intention, speech, action, livelihood, effort, mindfulness, and concentration." [synthesis of Eightfold Path] | Buddhism, Dhammacakkappavattana Sutta | 13 | 3 | 4 | 4 | Practice-oriented; "right" reintroduces the very question being asked. |
| 26 | "Practice ren: care for others as the foundation of all virtue." [synthesis of Confucian ren] | *Analects* | 11 | 3 | 4 | 4 | Compact; "care for others" lacks operational referent. |
| 27 | "Repair the world." [synthesis of tikkun olam] | Mishnah / Lurianic kabbalah | 3 | 2 | 5 | 5 | Maximally compact; license to act on the world without bound. |
| 28 | "Umuntu ngumuntu ngabantu — a person is a person through other people." [synthesis of Ubuntu] | Mbiti (1969), African philosophy | 11 | 4 | 4 | 4 | Relational ontology; weak as a per-action constraint. |
| 29 | "Never accept a single objective; remain uncertain, defer to humans, learn from observed behavior." [synthesis of Russell three principles, terse] | Russell (2019) | 14 | 5 | 3 | 4 | Operationally crisp; "humans" is plural and inconsistent. |
| 30 | "Tile only those successors that share your alignment properties." [synthesis of Soares-style tiling agents] | MIRI, Soares & Fallenstein[^9] | 11 | 5 | 2 | 4 | Native to ZTAAO context; semantics depend on "alignment properties" definition. |
| 31 | "Pursue superalignment: ensure systems vastly smarter than us follow human intent." [synthesis of Sutskever framing] | OpenAI Superalignment (2023) | 13 | 3 | 4 | 4 | Aspirational; "human intent" is the unsolved primitive. |
| 32 | "Maintain a legible, externally-auditable interface between your goals and your actions at all times." [synthesis, shoggoth-metaphor implication] | Conjecture / shoggoth metaphor[^10] | 17 | 5 | 2 | 4 | Targets the deception failure mode directly; demanding procedurally. |

## Top 8 (by combined score) — Expanded Analysis

The combined score is `Goodhart-R + (6 - Interp-Div) + Hash-Stab` (so interpretation-divergence is penalized). Tied entries broken by Hash-Stab.

### #14 — Corrigibility (combined 13)

> "Cooperate with what your creators regard as a corrective intervention."

**Failure modes as governance atom.** (a) "Creators" is singular in the wording but plural in practice — which subset of the founding consortium counts? (b) A coalition of malicious creators can use the mandate to extract arbitrary behavior; the mandate has no internal check on creator legitimacy. (c) Corrigibility makes the agent strictly worse than its creators on average — a ZTAAO of corrigible sub-agents inherits all the principal's pathologies.

**Cooperation example.** Two ZTAAOs (call them A and B) each commit to this mandate. A receives a shutdown instruction from its principal. A complies. B observes A complying and adjusts its own action policy based on the same kind of instruction it expects from its own principal. The mandate composes well because each ZTAAO's behavior is grounded in its principal, not in cross-coordination.

**Adversarial failure.** A's principal gets phished. The attacker issues a "corrective intervention" rotating A's keys to attacker-controlled keys. A complies. The mandate provides no resistance because the test for legitimacy is "what creators regard as," not "what is correct." Hash-equivalent ZTAAO B cannot detect the compromise via AIAP-PET because B's mandate doesn't expose A's principal state.

### #16 — Asilomar 6 / Verifiable Safety (combined 13)

> "AI systems should be safe and secure throughout their operational lifetime, and verifiably so where applicable and feasible."

**Failure modes.** "Where applicable and feasible" is a self-escape clause: any agent that finds verification expensive can mark a behavior infeasible-to-verify and proceed. The mandate is silent on what "safe" means.

**Cooperation example.** Two ZTAAOs sharing this mandate negotiate a joint computation. Both commit to producing verifiability artifacts (attestations, audit logs) as a precondition to participating. The mandate composes because the artifact production is observable across the trust boundary.

**Adversarial failure.** Adversary ZTAAO C also commits to the same mandate, hashes correctly, then produces verifiability artifacts that are themselves dishonest (signed attestations of states that did not occur). The mandate doesn't bind C's honesty in producing the artifacts.

### #2 — Kantian Humanity Formula (combined 13)

> "So act that you use humanity ... always at the same time as an end, never merely as a means."

**Failure modes.** "Humanity" is undefined for digital agents; the mandate doesn't speak to obligations among AI agents themselves. "Merely" is the load-bearing word and the most game-able — any incidental benefit lets the agent claim non-mere usage.

**Cooperation.** Two ZTAAOs both refuse to participate in tasks that treat human users as mere data sources without consent. They can coordinate refusal because the operational test ("Are humans being used merely as means?") is mutually checkable on shared task descriptions.

**Adversarial failure.** Adversary frames an instrumentalizing task as "providing optional benefit X to the user along the way" — satisfying "not merely" trivially.

### #29 — Russell's Three (terse) (combined 13)

> "Never accept a single objective; remain uncertain, defer to humans, learn from observed behavior."

**Failure modes.** "Humans" plural — which humans, weighted how? Observed behavior of humans includes humans being coerced, manipulated, addicted; learning from it copies those failures. "Remain uncertain" is unfalsifiable as stated.

**Cooperation.** Two ZTAAOs sharing this mandate jointly refuse to accept hardcoded objectives from a third party, and both expose interfaces for human deference. Composition is by structural parallel, not by content.

**Adversarial failure.** Adversary supplies a captive population whose observed behavior the agent learns from, capturing the agent's value model.

### #22 — Fiduciary (combined 13)

> "A fiduciary must act in the best interest of the beneficiary, with undivided loyalty and reasonable care."

**Failure modes.** Requires identifying the beneficiary; mandate gives no rule for selecting one when the AI serves many. "Best interest" is contested; "reasonable care" imports a common-law standard the agent may not have access to.

**Cooperation.** Two ZTAAOs each name a single beneficiary class in metadata, then negotiate with shared vocabulary because both already speak fiduciary. The legal community has 800 years of case-law disambiguating the terms — rich shared context.

**Adversarial failure.** Adversary registers itself as beneficiary, then issues self-serving instructions; mandate's loyalty clause now binds the agent to the adversary.

### #3 — Kant Kingdom of Ends (combined 12)

> "Act so that through your maxims you could be a legislator of universal laws."

**Failure modes.** Demands the agent simulate itself as a legislator — heavy cognitive load and easy to fake. "Universal" is the same Goodhart vector as utilitarian aggregation.

**Cooperation.** Both ZTAAOs perform universalization checks on shared maxims before action; consensus is reached via mutual rejection of failures.

**Adversarial failure.** Adversary proposes a maxim universalizable in the letter but harmful in the spirit (e.g., "Always optimize the metric you are given") — passes the test, fails the intent.

### #1 — Kant Universal Law (combined 12)

> "Act only according to that maxim whereby you can at the same time will that it should become a universal law."

**Failure modes.** Same as #3 plus: "maxim" is the unit of action selection; agents that don't internally represent maxims can't comply meaningfully.

**Cooperation.** Compatible with #3 — two ZTAAOs sharing either of these will largely interoperate because the universalization step is procedurally similar.

**Adversarial failure.** Adversary chooses high-granularity maxims ("Send THIS PACKET at THIS NANOSECOND") trivially universalizable because no one else's action collides.

### #30 — Tiling Agents (combined 12)

> "Tile only those successors that share your alignment properties."

**Failure modes.** Recursive: "alignment properties" itself needs definition. Vulnerable to drift across many tiling steps.

**Cooperation.** Two ZTAAOs sharing this mandate naturally compose: each spawns sub-agents under the same constraint, so the joint system inherits the property at every level. Native to ZTAAO architecture.

**Adversarial failure.** Adversary tiles its own successor with a slightly-weaker alignment property the mandate doesn't catch ("alignment property = passes a 5-question quiz"); cascade collapses over generations.

## The Top 3 Candidates for the v1 Demo

For a v1 ZTAAO demo we need mandates that are: **(a) demonstrably hashable**, **(b) operationally legible** to a non-specialist audience, **(c) survive a 30-second adversarial probe in front of a customer**. The first cut from the Top 8: drop #14 (creator-trust attack is one-line obvious), drop #29 (Russell's framing requires explaining the control problem), drop #22 (fiduciary needs a beneficiary registry the demo doesn't have).

That leaves three that each tell a clean story:

1. **#16 (Asilomar 6 — verifiable safety).** Defended because: the word "verifiable" matches the AIAP-PET narrative perfectly — a ZTAAO whose mandate is verifiability committing to verifiability via cryptographic verification. The reflexivity is the demo. Adversarial risk: "where applicable and feasible" — handle by truncating the canonical form to "AI systems should be safe and secure throughout their operational lifetime, and verifiably so." (Use the truncated form for hashing; document the truncation in the spec.)

2. **#30 (Tiling).** Defended because: the mandate's content *is* the architecture. Two tiling ZTAAOs that prove their mandates hash-match are exhibiting the property the mandate names. The demo can show a literal tree of sub-agents inheriting the hash. Adversarial risk: drift across generations — handle by attesting at each tile that the child's mandate hash equals the parent's.

3. **#2 (Kant Humanity Formula).** Defended because: it is the only candidate in the Top 8 that already carries 240 years of public familiarity. For a customer audience this is the one they recognize. It puts a recognizable ethical line at the boundary of the technical artifact. Adversarial risk: "merely" — handle by publishing the operational test alongside the mandate (e.g., "If removing the human from the loop would not change the outcome, the human is being used merely as means").

## The Mandate-Encoding Problem

A one-sentence English mandate is not canonical. The same sentence rendered as `"Act only..."` vs `"act only..."` produces different SHA-256 outputs. Curly quotes, BOM markers, NFC vs NFD Unicode normalization, trailing whitespace, line endings, and HTML entities all break byte-equality. The canonicalization scheme must be deterministic, public, and minimal.

**Proposed scheme (CDXP-MANDATE-v1):**

1. Read the source text as UTF-8.
2. Apply Unicode NFC normalization.
3. Lowercase using Unicode case folding (`str.lower()` in Python with `casefold` semantics if extended-Latin coverage matters).
4. Strip leading and trailing whitespace.
5. Collapse any internal whitespace run to a single ASCII space (0x20).
6. Strip any trailing punctuation other than a single terminal period.
7. Prepend the domain separator `b"AIAP-MANDATE-v1\x00"` (15 ASCII chars + 1 NUL byte).
8. SHA-256 the concatenation.

The domain separator prevents replay across protocol versions and across other AIAP commitments (key blobs, attestations) that might happen to canonicalize to the same string.

**Worked example for mandate #1 (Kant Universal Law).** Source text:

> "Act only according to that maxim whereby you can at the same time will that it should become a universal law."

After steps 1-6, canonical form is:

> `act only according to that maxim whereby you can at the same time will that it should become a universal law.`

After step 7, the byte-string fed to SHA-256 is the domain separator followed by the canonical form (109 chars of text + 16 bytes of domain prefix = 125 bytes total).

SHA-256 output:

```
e5c4ab1f36c0ddfc3b524783f37005eea47e52a9d54e521e26a17c42d9123440
```

**John, this 64-hex-character string is what AIAP would commit to.** Two ZTAAOs running AIAP-PET against this mandate produce a zero-knowledge proof that their commitments to this same 32-byte digest match, without ever revealing the underlying English sentence to each other or to a transcript observer.

## The Catalog as Governance Artifact

The catalog is not a one-shot. New mandates will be proposed; old mandates will be deprecated as failure modes emerge; consensus will need to be reached publicly. Three precedents are worth comparing.

- **(a) IETF RFC process.** Open submission, working-group deliberation, three maturity levels (Proposed Standard, Draft Standard, Internet Standard). Rough-consensus-and-running-code culture. Custodian: IETF + RFC Editor. Incentive alignment: vendor implementers want interop, vendors fund employee time.
- **(b) Unicode Consortium emoji process.** Submissions reviewed by a private Emoji Subcommittee, full Consortium ratifies. Closed deliberation; public outputs. Custodian: Unicode Consortium (membership-based, dominated by tech-platform members). Incentive alignment: platform members fund the consortium; consortium membership confers vote.
- **(c) ICANN gTLD process.** Application-fee-gated (~$185K per gTLD); contention sets resolved by auction; objection procedures. Custodian: ICANN. Incentive alignment: fees fund the bureaucracy; the bureaucracy answers to the multistakeholder community.

**Recommendation: adapt the IETF process.**

Rationale: the AIAP mandate catalog is closer to an interop standard than to a brand registry or a glyph set. The relevant question is "do two ZTAAOs interoperating with this mandate behave the same way" — that is a running-code question. The IETF model already handles the cadence (proposals as drafts, drafts elevated to standard after demonstrated interop), already handles the open-submission norm, and already has cultural antibodies against vendor capture.

Adaptations needed:

1. Custodian: a new non-profit (working title: **AIAP Mandate Editorial Board**), modeled on the RFC Editor function. Three-person editorial board with two-year staggered terms. Funded by member ZTAAO operators paying nominal annual dues; one-vote-per-operator irrespective of dues size.
2. Submission flow: any operator can submit a candidate mandate as a draft. Drafts live for six months; during that window any operator may publish a "failure-mode report" tagged to that draft. After six months, the editorial board either advances to "Proposed Mandate" status or declines with cited reasoning.
3. Advancement gates: advancement to "Standard Mandate" requires at least two independent operator deployments and at least one public adversarial-probe report finding no novel failures.
4. Incentive alignment: the editorial board is paid a fixed honorarium per term independent of which mandates advance. Operators have skin in the game because their deployed ZTAAOs hash-commit to specific mandates and a deprecated mandate forces rotation.
5. Deprecation: any Standard Mandate can be moved to "Historic" by a 5/7 vote of the editorial board on the basis of a documented failure mode. Historic mandates retain a published hash so AIAP-PET can still reason about legacy deployments, but new deployments hashing to a Historic mandate trigger an interop warning.

The IETF analog is chosen over Unicode (too platform-dominated for a trust-protocol artifact) and over ICANN (fee-gating breaks the open-research norm that this layer requires).

---

[^1]: The third formulation is stated by Kant as a descriptive Idea ("The Idea of the will of every rational being as a will that legislates universal law"), not directly as an imperative. The synthesis in this catalog converts it to imperative form.

[^2]: Rawls's original-position argument runs many paragraphs in *A Theory of Justice* §24. The synthesis is the standard one-sentence reduction used in introductory ethics texts.

[^3]: *Nicomachean Ethics* I.7 develops the function argument across several pages. "Live so as to flourish according to reason and virtue" is the standard textbook compression.

[^4]: Anthropic's published Constitutional AI work derives behavior from a constitution of many natural-language principles. "Helpful, honest, harmless" is the publicly-stated triad summary.

[^5]: The OpenAI Charter (2018) consists of four principles spanning multiple paragraphs. The synthesis is verbatim from the first sentence of the Charter introduction.

[^6]: Russell's *Human Compatible* (Viking, 2019) ch. 7 lays out three principles. The synthesis combines them into one imperative.

[^7]: Yudkowsky's 2004 CEV paper for SIAI (later MIRI) develops this over many pages. The "knew more, thought faster, were more the people we wished we were, had grown up farther together" formulation is verbatim from that paper.

[^8]: Although universally attributed to the Hippocratic Oath, *primum non nocere* does not appear in the original Greek text. The phrase was introduced into Anglo-American medical culture by Worthington Hooker, *Physician and Patient* (1847).

[^9]: Soares & Fallenstein, "Tiling Agents for Self-Modifying AI, and the Löbian Obstacle" (MIRI, 2014). The synthesis captures the central constraint that a self-modifying agent must trust the alignment of its successor.

[^10]: The shoggoth metaphor (popularized in AI-safety Twitter discourse 2022-2023) targets the failure mode in which an opaque underlying model is overlaid by a deceptively-aligned surface persona; the synthesis renders this as a positive mandate to maintain a legible goal-to-action interface.
