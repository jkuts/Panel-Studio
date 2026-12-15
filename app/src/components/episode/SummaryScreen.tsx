"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AiChip, Button, Chip, EmptyState, Textarea, useToast } from "@/components/ui";
import { currentVersion, type Episode } from "@/lib/episode";
import { useEpisodeEdits } from "@/lib/edits";
import { useDecision, VERDICTS, type Verdict } from "@/lib/decision";
import { episodeStats } from "@/lib/episodes";
import { summarise, type PanelStat, type TestResults } from "@/lib/results";
import { EpisodeHeader } from "./EpisodeHeader";
import s from "./summary.module.css";

const pct = (x: number) => `${Math.round(x * 100)}%`;
const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`;
const fmtDate = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const ANSWER = { yes: "Yes", maybe: "Maybe", no: "No" } as const;

/** The decision-meeting screen: what readers did with the pilot, how it was made, and the call. */
export function SummaryScreen({ episode: base, results }: { episode: Episode; results: TestResults }) {
  const { episode, changedCount } = useEpisodeEdits(base);
  const sum = summarise(episode, results);
  const stats = episodeStats(base);
  const has = sum.readers > 0;

  return (
    <div className={s.page}>
      <EpisodeHeader episode={episode} active="summary" />
      <main className={s.main}>
        <div className={s.head}>
          <div>
            <h1 className={s.title}>Greenlight summary</h1>
            <p className={s.lede}>Should {episode.series} become a series? What readers did with the pilot, how it was made, and your call.</p>
          </div>
          <p className={s.sync}>
            Reader test since {results.testStarted} · synced {fmtDate(results.syncedAt)} ·{" "}
            <a href={results.testUrl} target="_blank" rel="noreferrer">
              Open the test page ↗
            </a>
          </p>
        </div>

        <section className={s.tiles} aria-label="Headline results">
          <Tile label="Readers" value={has ? String(sum.readers) : "—"} note={has ? `${sum.phones} on a phone` : "No readers yet"} />
          <Tile label="Finished the episode" value={has ? pct(sum.finished / sum.readers) : "—"} note={has ? `${sum.finished} of ${sum.readers}` : "Reached the last panel"} />
          <Tile
            label="Would read episode 2"
            value={sum.answered ? pct(sum.answers.yes / sum.answered) : "—"}
            note={sum.answered ? `Yes, of ${sum.answered} who answered` : "Asked after the last panel"}
          />
          <Tile label="Median reading time" value={sum.medianSeconds != null ? mmss(sum.medianSeconds) : "—"} note="Time with panels on screen" />
        </section>

        {has ? (
          <>
            <section className={s.card} aria-labelledby="drop-h">
              <div className={s.cardHead}>
                <div>
                  <h2 id="drop-h" className={s.h2}>
                    Where readers stopped
                  </h2>
                  <p className={s.sub}>Share of readers who reached each panel.</p>
                </div>
                {sum.drop && <DropNote episode={episode} after={sum.drop.after} points={sum.drop.points} />}
              </div>
              <Columns
                panels={sum.panels}
                value={(p) => p.share}
                max={1}
                ticks={[0, 0.5, 1]}
                tick={pct}
                emphasis={sum.drop ? sum.drop.after + 1 : null}
                describe={(p) => `Panel ${p.number}: ${pct(p.share)} of readers reached it (${p.reached} of ${sum.readers})`}
                episodeId={episode.id}
              />
            </section>

            <div className={s.twoCol}>
              <section className={s.card} aria-labelledby="dwell-h">
                <h2 id="dwell-h" className={s.h2}>
                  Where readers lingered
                </h2>
                <p className={s.sub}>Average seconds on each panel, among readers who reached it. Long stops can mean a strong beat or a confusing one.</p>
                <Columns
                  panels={sum.panels}
                  value={(p) => p.avgSeconds ?? 0}
                  max={Math.max(5, ...sum.panels.map((p) => p.avgSeconds ?? 0))}
                  ticks={[0, 0.5, 1].map((f) => f * Math.max(5, ...sum.panels.map((p) => p.avgSeconds ?? 0)))}
                  tick={(v) => `${Math.round(v)} s`}
                  emphasis={null}
                  describe={(p) => (p.avgSeconds == null ? `Panel ${p.number}: nobody reached it` : `Panel ${p.number}: ${p.avgSeconds.toFixed(1)} s on average`)}
                  episodeId={episode.id}
                  small
                />
              </section>

              <section className={s.card} aria-labelledby="ans-h">
                <h2 id="ans-h" className={s.h2}>
                  Would you read episode 2?
                </h2>
                <p className={s.sub}>{sum.answered ? `${sum.answered} of ${sum.readers} readers answered.` : "No answers yet."}</p>
                <ul className={s.answers}>
                  {(["yes", "maybe", "no"] as const).map((a) => {
                    const share = sum.answered ? sum.answers[a] / sum.answered : 0;
                    return (
                      <li key={a} className={s.answer}>
                        <span className={s.answerLabel}>{ANSWER[a]}</span>
                        <span className={s.track}>
                          <span className={s.fill} style={{ width: `${share * 100}%` }} />
                        </span>
                        <span className={s.answerValue}>
                          {pct(share)} <span className={s.muted}>({sum.answers[a]})</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>

            <section className={s.card} aria-labelledby="com-h">
              <h2 id="com-h" className={s.h2}>
                What readers said <span className={s.muted}>({sum.comments.length})</span>
              </h2>
              {sum.comments.length === 0 ? (
                <p className={s.sub}>No comments yet. The comment is optional.</p>
              ) : (
                <ul className={s.comments}>
                  {sum.comments.map((c, i) => (
                    <li key={i} className={s.comment}>
                      {c.answer && <Chip>{ANSWER[c.answer]}</Chip>}
                      <p>{c.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : (
          <section className={s.card}>
            <EmptyState title="No readers yet">
              Share the test page to start collecting results: readers need a Claude account, and you share the page with them as Contributors (view-only viewers can&apos;t
              save answers). Results show here after the next sync.
            </EmptyState>
          </section>
        )}

        <section className={s.card} aria-labelledby="made-h">
          <h2 id="made-h" className={s.h2}>
            How the pilot was made
          </h2>
          <p className={s.sub}>A prototype to test the story, not the final art. The published webtoon is drawn by artists.</p>
          <ul className={s.made}>
            <li>
              <span className={s.madeValue}>{stats.panels}</span>
              <span>
                panels, all <AiChip>AI-rendered</AiChip> from the approved script and character sheets
              </span>
            </li>
            <li>
              <span className={s.madeValue}>{stats.fixed}</span>
              <span>panels fixed after a quality review; the originals are kept as versions ({stats.versions} versions in all)</span>
            </li>
            <li>
              <span className={s.madeValue}>{stats.lettering}</span>
              <span>lettering items on their own text layer, never drawn into the art</span>
            </li>
            <li>
              <span className={s.madeValue}>{stats.scenes}</span>
              <span>scenes in the creator-approved script; story, characters and lettering are the creator&apos;s decisions</span>
            </li>
            {changedCount > 0 && (
              <li>
                <span className={s.madeValue}>{changedCount}</span>
                <span>panels changed in review in this browser (not yet in the published test page)</span>
              </li>
            )}
          </ul>
          <ul className={s.fixes} aria-label="Panels fixed after review">
            {base.panels
              .filter((p) => p.qc)
              .map((p) => (
                <li key={p.id}>
                  <Link href={`/episodes/${episode.id}?panel=${p.id}`} className={s.fix}>
                    <span className={s.fixImg}>
                      <Image src={currentVersion(p).image} alt="" fill sizes="64px" />
                    </span>
                    <span>
                      Panel {p.number}
                      <br />
                      <span className={s.muted}>
                        QC {p.qc!.originalScore ?? "?"} → {p.qc!.score}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>

        <DecisionCard episodeId={episode.id} readers={sum.readers} />
      </main>
    </div>
  );
}

function Tile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className={s.tile}>
      <span className={s.tileLabel}>{label}</span>
      <span className={s.tileValue}>{value}</span>
      <span className={s.tileNote}>{note}</span>
    </div>
  );
}

function DropNote({ episode, after, points }: { episode: Episode; after: number; points: number }) {
  const p = episode.panels.find((x) => x.number === after + 1);
  if (!p) return null;
  return (
    <Link href={`/episodes/${episode.id}?panel=${p.id}`} className={s.dropNote}>
      <span className={s.fixImg}>
        <Image src={currentVersion(p).image} alt="" fill sizes="64px" />
      </span>
      <span>
        <strong>Biggest drop: panel {p.number}</strong>
        <br />
        <span className={s.muted}>
          {Math.round(points)} points fewer readers than panel {after}
        </span>
      </span>
    </Link>
  );
}

type ColumnsProps = {
  panels: PanelStat[];
  value: (p: PanelStat) => number;
  max: number;
  ticks: number[];
  tick: (v: number) => string;
  emphasis: number | null;
  describe: (p: PanelStat) => string;
  episodeId: string;
  small?: boolean;
};

/** One column per panel, single series: HTML bars, hover or focus a column for its value. */
function Columns({ panels, value, max, ticks, tick, emphasis, describe, episodeId, small }: ColumnsProps) {
  const [hover, setHover] = useState<number | null>(null);
  const hp = hover != null ? panels[hover] : null;
  return (
    <div className={s.chart} data-small={small}>
      <div className={s.plot}>
        {ticks.map((t) => (
          <span key={t} className={s.grid} style={{ bottom: `${(t / max) * 100}%` }}>
            <span className={s.gridLabel}>{tick(t)}</span>
          </span>
        ))}
        <ol className={s.cols} onMouseLeave={() => setHover(null)}>
          {panels.map((p, i) => (
            <li key={p.number} className={s.col}>
              <Link
                href={`/episodes/${episodeId}?panel=p${String(p.number).padStart(2, "0")}`}
                className={s.hit}
                aria-label={describe(p)}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <span className={s.bar} data-emphasis={p.number === emphasis} style={{ height: `${Math.max(0, Math.min(1, value(p) / max)) * 100}%` }} />
              </Link>
            </li>
          ))}
        </ol>
        {hp && (
          <div className={s.tip} style={{ left: `${((hover! + 0.5) / panels.length) * 100}%` }} role="status">
            {describe(hp)}
          </div>
        )}
      </div>
      <ol className={s.xAxis} aria-hidden="true">
        {panels.map((p) => (
          <li key={p.number}>{p.number === 1 || p.number % 5 === 0 ? p.number : ""}</li>
        ))}
      </ol>
      <details className={s.table}>
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Panel</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {panels.map((p) => (
              <tr key={p.number}>
                <td>{p.number}</td>
                <td>{describe(p).replace(/^Panel \d+: /, "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

function DecisionCard({ episodeId, readers }: { episodeId: string; readers: number }) {
  const { decision, set } = useDecision(episodeId);
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const showForm = !decision || editing;
  return (
    <section className={`${s.card} ${s.decision}`} aria-labelledby="dec-h">
      <h2 id="dec-h" className={s.h2}>
        Your call
      </h2>
      {showForm ? (
        <DecisionForm
          readers={readers}
          initial={decision}
          onCancel={decision ? () => setEditing(false) : undefined}
          onSave={(verdict, note) => {
            const before = decision;
            set({ verdict, note, decidedAt: new Date().toISOString() });
            setEditing(false);
            toast.show({ text: "Decision saved.", action: { label: "Undo", onClick: () => set(before) } });
          }}
        />
      ) : (
        <div className={s.decided}>
          <p className={s.verdict}>{VERDICTS.find((v) => v.value === decision.verdict)?.label}</p>
          {decision.note && <p className={s.note}>{decision.note}</p>}
          <p className={s.sub}>
            Decided {fmtDate(decision.decidedAt)}, with {readers} reader{readers === 1 ? "" : "s"} in the test · saved in this browser
          </p>
          <div>
            <Button size="sm" onClick={() => setEditing(true)}>
              Change decision
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

function DecisionForm({
  readers,
  initial,
  onSave,
  onCancel,
}: {
  readers: number;
  initial: { verdict: Verdict; note: string } | null;
  onSave: (v: Verdict, note: string) => void;
  onCancel?: () => void;
}) {
  const [verdict, setVerdict] = useState<Verdict | null>(initial?.verdict ?? null);
  const [note, setNote] = useState(initial?.note ?? "");
  return (
    <form
      className={s.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (verdict) onSave(verdict, note.trim());
      }}
    >
      <fieldset className={s.verdicts}>
        <legend className={s.sub}>Next step for this pilot</legend>
        {VERDICTS.map((v) => (
          <label key={v.value} className={s.verdictOption} data-checked={verdict === v.value}>
            <input type="radio" name="verdict" value={v.value} checked={verdict === v.value} onChange={() => setVerdict(v.value)} />
            <span>
              <strong>{v.label}</strong>
              <br />
              <span className={s.muted}>{v.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <Textarea label="Why (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What tipped it, and what would change your mind." />
      {readers === 0 && <p className={s.warn}>No reader results yet: this call rests on the pilot alone.</p>}
      <div className={s.formActions}>
        <Button type="submit" variant="primary" disabled={!verdict}>
          Save decision
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
