// Homepage figures are read from a public Google Sheet, so the team can update
// numbers without changing code. Use the first tab of the sheet. Two layouts
// work:
//   1. Labels in row 1 and figures in row 2, one column per figure:
//        Children made aware | Sessions conducted | Learning kits distributed
//        70+                 | 4                  | 60+
//   2. One row per figure: Icon | Figure | Label | Description
// Share the sheet with "Anyone with the link can view" and save the link or ID
// as VITE_GOOGLE_SHEET_ID. No API key is needed.
import { useEffect, useState } from "react";
import { content, type StatItem } from "./content";

/** Accept a sheet ID or a full Google Sheets link. */
function parseSheetId(value: string | undefined) {
  const raw = (value ?? "").trim();
  if (!raw) return "";
  const match = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : raw.replace(/[?#].*$/, "");
}

// Public sheet link or ID. The team's figures sheet:
const DEFAULT_SHEET_ID = "1ZPu9pz3r_u_Bu8FJBmJRIJAJFJvXiVJd_mx3NXbxVhs";
const envSheetId = parseSheetId(import.meta.env.VITE_GOOGLE_SHEET_ID as string | undefined);
const SHEET_ID = envSheetId.length >= 20 ? envSheetId : DEFAULT_SHEET_ID;

const REFRESH_MS = 5 * 60 * 1000;
const MAX_ITEMS = 6;
const fallbackItems = content.stats.items;

/** Parse CSV text, including quoted fields with commas, quotes and line breaks. */
export function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.map((cells) => cells.map((cell) => cell.trim())).filter((cells) => cells.some((cell) => cell.length > 0));
}

function isHeaderRow(row: string[]) {
  return /^(icon|figure|value|number|label|title|stat|description)$/i.test(row[0] ?? "") || /^(figure|value|number)$/i.test(row[1] ?? "");
}

function toStat(row: string[]): StatItem | null {
  const [icon = "", figure = "", label = "", description = ""] = row;
  if (!figure || !label) return null;
  return { icon: icon.toLowerCase(), figure, label, description };
}

/** Choose an icon from the label words when the sheet has no Icon column. */
const iconRules: [RegExp, string][] = [
  [/child|kid|student|people|family/i, "people"],
  [/kit|book|learn|read|school|stationery/i, "book"],
  [/session|workshop|awareness|class|activity/i, "school"],
  [/tree|forest|plant|environment|climate/i, "trees"],
  [/eye|vision|health|sight/i, "eye"],
  [/heart|donat|support|care|love/i, "heart"],
];

const iconFor = (label: string) => iconRules.find(([pattern]) => pattern.test(label))?.[1] ?? "";

/** True when row 1 holds labels and row 2 holds the figures, one column per figure. */
function isColumnLayout(rows: string[][]) {
  if (rows.length < 2) return false;
  const labels = rows[0];
  const figures = rows[1];
  if (labels.length < 2 || figures.length > labels.length) return false;
  if (labels.some((cell) => /\d/.test(cell))) return false;
  // A blank figure cell is allowed; that column shows a dash until it gets a figure.
  return figures.some((cell) => /\d/.test(cell)) && figures.every((cell) => cell === "" || /\d/.test(cell));
}

/** Read figures from a sheet with labels in row 1 and figures in row 2. */
function toColumnStats(rows: string[][]): StatItem[] {
  const [labels, figures] = rows;
  return labels.flatMap((label, index) => {
    const figure = figures[index] ?? "";
    // A column with a blank figure still shows, with a dash, until its figure is added.
    return label ? [{ icon: iconFor(label), figure: figure || "—", label, description: "" }] : [];
  });
}

/** Read figures from a sheet with one figure per row. */
function toRowStats(rows: string[][]): StatItem[] {
  if (rows.length > 0 && isHeaderRow(rows[0])) rows.shift();
  return rows.map(toStat).filter((item): item is StatItem => item !== null);
}

async function fetchSheetStats(): Promise<StatItem[]> {
  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(SHEET_ID)}/gviz/tq?tqx=out:csv&t=${Date.now()}`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Google Sheets returned ${response.status}.`);
  const rows = parseCsv(await response.text());
  const items = (isColumnLayout(rows) ? toColumnStats(rows) : toRowStats(rows)).slice(0, MAX_ITEMS);
  if (items.length === 0) throw new Error("No figures were found in the Google Sheet.");
  return items;
}

/** Figures from the Google Sheet when it is connected, else the fallback figures in `content.ts`. */
export function useSheetStats() {
  const [items, setItems] = useState<StatItem[]>(fallbackItems);
  useEffect(() => {
    if (!SHEET_ID) return;
    let cancelled = false;
    const load = () => {
      fetchSheetStats()
        .then((next) => {
          if (!cancelled) setItems(next);
        })
        .catch((error) => {
          console.warn("Google Sheet figures could not be loaded. The fallback figures are used.", error);
        });
    };
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, []);
  return items;
}
