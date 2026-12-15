---
name: product-case-study
description: How Panel Studio features are researched, framed, and written up for the portfolio: creator research, hypotheses, flows, policies, metrics, and case study pages. Use when planning a new feature, writing anything in docs/, preparing interviews or tests, or turning built work into portfolio material.
---

# Product case study method

The portfolio is aimed at **product designer / design engineer roles at webtoon companies**. Reviewers look for: product thinking (why, not just what), hypotheses and validation, policy/business awareness, working prototypes, and judgment about AI. Every feature must show all of these.

## Before building a feature: frame it
Create `docs/case-study/<feature>.md` from the template below and fill sections 1–5 *before* writing code. Show it to the user (the designer) for sign-off. They own the decisions.

## Template
```markdown
# <Feature name>

## 1. Problem
Who (which creator, at which step), what pain, how often, evidence (interview quote, data, observation).

## 2. Insight
The non-obvious thing we learned that shapes the solution.

## 3. Hypothesis
We believe <change> for <creators> will <outcome>.
We'll know it's true when <metric> reaches <target> in <test>.

## 4. Principles & constraints
How "the creator stays the author" applies here. Technical limits (local GPU, latency).

## 5. Flow
Step-by-step user flow (mermaid or numbered), including error/empty/slow states.

## 6. Policy decisions
Rights & ownership of outputs, AI disclosure to readers, training data / consent, moderation, what the AI must never do. State each decision and the reasoning.

## 7. Prototype
Link / screenshots / what is real vs mocked.

## 8. Test & results
Method (who, how many, tasks), what happened, numbers, quotes.

## 9. Decisions & next
What changed because of the results. What we'd do with more time.
```

## Research
- Store raw notes in `docs/research/` (one file per interview/test, anonymized: "Creator A, CANVAS artist, 2 yrs").
- Interview guide focuses on the *episode production process* and time sinks, not on "would you use AI?" (leading).
- Recruit from webcomic communities (Reddit r/webtoons r/webcomics, Discord art servers). The user does the outreach; never message people on their behalf.
- Never invent quotes, numbers, or participants. If data doesn't exist yet, write `TBD: needs research` explicitly.

## Metrics we care about
- Time per panel (sketch → finished render) vs creator's current baseline
- Edit distance: how much the creator changes AI proposals (lower = better fit; zero might mean rubber-stamping)
- Acceptance rate of AI proposals; variants needed per accepted panel
- Faithfulness: creator rating "this still looks like my panel" (1–5)
- Task success in usability tests

## Policies (standing positions, revisit with the user)
- Creator owns all outputs; tool claims no rights.
- No training on creators' work without explicit opt-in.
- AI-assisted panels are tracked (provenance sidecar) so creators can disclose if a platform requires it.
- The tool never generates in another named artist's style.

## Writing style
- Lead with the outcome, then the reasoning. Short paragraphs, scannable headings.
- Show trade-offs considered and why one was chosen.
- Honest about what's mocked, synthetic (e.g. test sketches), or untested.
- The user is the designer: write in their first person ("I decided…") for portfolio pages; Claude's role is "built with Claude Code" in the process section.
