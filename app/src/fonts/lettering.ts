import { Caveat, Kalam } from "next/font/google";
import localFont from "next/font/local";

/** Lettering fonts (docs/lettering.md). Comic Neue and Bangers are SIL OFL, licences beside the files. */
export const comicNeue = localFont({
  src: [
    { path: "./ComicNeue-Bold.ttf", weight: "700", style: "normal" },
    { path: "./ComicNeue-BoldItalic.ttf", weight: "700", style: "italic" },
  ],
  variable: "--font-letter",
  display: "swap",
});

export const bangers = localFont({ src: "./Bangers-Regular.ttf", variable: "--font-sfx", display: "swap" });

/** In-world handwriting: Hana's loose pencil and Mira's small neat ink. */
export const caveat = Caveat({ weight: "500", subsets: ["latin"], variable: "--font-hand-h", display: "swap" });
export const kalam = Kalam({ weight: "300", subsets: ["latin"], variable: "--font-hand-m", display: "swap" });

export const letteringFontVars = [comicNeue.variable, bangers.variable, caveat.variable, kalam.variable].join(" ");
