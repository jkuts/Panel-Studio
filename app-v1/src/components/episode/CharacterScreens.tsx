import Image from "next/image";
import Link from "next/link";
import { AiChip, Chip } from "@/components/ui";
import { currentVersion, type Character, type Episode, type Location } from "@/lib/episode";
import { ReferenceSettings } from "./ReferenceSettings";
import { EpisodeHeader } from "./EpisodeHeader";
import s from "./episode.module.css";

/** Panels a character is in, read from the script's "In it" column. */
export function appearances(episode: Episode, c: Character) {
  return episode.panels.filter((p) => p.script.inIt.includes(c.name));
}

const turnaround = (episode: Episode, c: Character) => episode.references.find((r) => r.id === c.referenceIds[0]);

/** The character bible: who is in the pilot, plus the places and props the art was held to. */
export function CharactersScreen({ episode }: { episode: Episode }) {
  const places = episode.references.filter((r) => r.kind !== "character");
  return (
    <div className={s.page}>
      <EpisodeHeader episode={episode} active="characters" />
      <main className={s.main}>
        <div className={s.pageHead}>
          <div>
            <h1 className={s.pageTitle}>Characters</h1>
            <p className={s.pageLede}>
              The approved designs every panel was rendered against. They keep the cast on-model across the episode, and they&apos;re what an artist receives at handoff.
            </p>
          </div>
        </div>

        <div className={s.castGrid}>
          {episode.cast.map((c) => {
            const ref = turnaround(episode, c);
            const n = appearances(episode, c).length;
            return (
              <Link key={c.id} href={`/episodes/${episode.id}/characters/${c.id}`} className={`${s.card} ${s.castCard}`}>
                <div className={s.sheet}>{ref && <Image src={ref.image} alt={`${c.name} turnaround: front, side and back`} fill sizes="(max-width: 800px) 100vw, 600px" />}</div>
                <div className={s.castBody}>
                  <span className={s.castName}>
                    {c.name}
                    <Chip>
                      In {n} panel{n === 1 ? "" : "s"}
                    </Chip>
                  </span>
                  {c.role && <p className={s.muted}>{c.role}</p>}
                  <p>{c.summary}</p>
                </div>
              </Link>
            );
          })}
        </div>

        <h2 className={s.sectionTitle}>Places and props</h2>
        <div className={s.refGrid}>
          {places.map((r) => {
            const loc = episode.locations.find((l) => l.referenceIds.includes(r.id));
            return (
              <figure key={r.id} className={`${s.card} ${s.refCard}`} style={{ margin: 0 }}>
                <div className={s.refImg}>
                  <Image src={r.image} alt={r.name} fill sizes="320px" />
                </div>
                <figcaption className={s.refBody}>
                  <strong>{loc ? <Link href={`/episodes/${episode.id}/places/${loc.id}`}>{r.name}</Link> : r.name}</strong> <span className={s.muted}>· {r.kind === "object" ? "Key prop" : "Location"}</span>
                  {loc && <p>{loc.description}</p>}
                  {r.kind === "object" && <p>Recurs through the episode; its cover has to match from panel to panel.</p>}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </main>
    </div>
  );
}

/** One character: design sheet, who they are, palette, expressions and where they appear. */
export function CharacterScreen({ episode, character: c }: { episode: Episode; character: Character }) {
  const ref = turnaround(episode, c);
  const panels = appearances(episode, c);
  return (
    <div className={s.page}>
      <EpisodeHeader episode={episode} active="characters" />
      <main className={s.main}>
        <div className={s.pageHead}>
          <div>
            <p className={s.eyebrow}>
              <Link href={`/episodes/${episode.id}/characters`} className={s.muted}>
                Characters
              </Link>{" "}
              / {c.name}
            </p>
            <h1 className={s.pageTitle}>{c.name}</h1>
            {c.role && <p className={s.pageLede}>{c.role}</p>}
          </div>
        </div>

        <div className={s.charLayout}>
          <figure className={`${s.card} ${s.charSheet}`} style={{ margin: 0 }}>
            <div className={s.sheet}>{ref && <Image src={ref.image} alt={`${c.name} turnaround: front, side and back`} fill sizes="(max-width: 1000px) 100vw, 700px" priority />}</div>
            <figcaption className={s.sheetCaption}>
              <AiChip>AI-made</AiChip> Turnaround, approved by the creator. The reference every panel was rendered against.
            </figcaption>
          </figure>

          <div className={`${s.card} ${s.facts}`}>
            <div>
              <p className={s.eyebrow}>Who they are</p>
              <p>{c.personality ?? c.summary}</p>
            </div>
            {c.voice && (
              <div>
                <p className={s.eyebrow}>Handwriting</p>
                <p>{c.voice}</p>
              </div>
            )}
            <div>
              <p className={s.eyebrow}>Look</p>
              <p>{c.look}</p>
            </div>
            {c.palette.length > 0 && (
              <div>
                <p className={s.eyebrow}>Palette</p>
                <ul className={s.palette}>
                  {c.palette.map((sw) => (
                    <li key={sw.part} className={s.swatch}>
                      <span className={s.swatchChip} style={{ background: sw.hex }} aria-hidden="true" />
                      {sw.part} <span className={`${s.muted} ${s.mono}`}>{sw.hex.toUpperCase()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {c.expressions.length > 0 && (
          <>
            <h2 className={s.sectionTitle}>
              Expressions <span className={s.muted}>({c.expressions.length})</span>
            </h2>
            <ul className={s.exprGrid}>
              {c.expressions.map((e) => (
                <li key={e.name} className={`${s.card} ${s.expr}`}>
                  <div className={s.exprImg}>
                    <Image src={e.image} alt={`${c.name}, ${e.name.toLowerCase()}`} fill sizes="180px" />
                  </div>
                  <div className={s.exprName}>{e.name}</div>
                </li>
              ))}
            </ul>
            <p className={s.note}>{c.expressionsNote}</p>
          </>
        )}

        <h2 className={s.sectionTitle}>
          In the episode <span className={s.muted}>({panels.length} panels)</span>
        </h2>
        <ul className={s.appearGrid}>
          {panels.map((p) => (
            <li key={p.id}>
              <Link href={`/episodes/${episode.id}?panel=${p.id}`} className={`${s.card} ${s.appear}`}>
                <div className={s.appearImg}>
                  <Image src={currentVersion(p).image} alt="" fill sizes="140px" />
                </div>
                <div className={s.appearLabel}>
                  Panel {p.number} · {p.script.expression !== "—" ? p.script.expression : p.script.shot}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

/** One place: its description and the settings for making a reference of it. */
export function PlaceScreen({ episode, place }: { episode: Episode; place: Location }) {
  return (
    <div className={s.page}>
      <EpisodeHeader episode={episode} active="characters" />
      <main className={s.main}>
        <div className={s.pageHead}>
          <div>
            <p className={s.eyebrow}>
              <Link href={`/episodes/${episode.id}/characters`} className={s.muted}>
                Characters
              </Link>{" "}
              / {place.name}
            </p>
            <h1 className={s.pageTitle}>{place.name}</h1>
            <p className={s.pageLede}>Place</p>
          </div>
        </div>
        <ReferenceSettings description={place.description} />
      </main>
    </div>
  );
}
