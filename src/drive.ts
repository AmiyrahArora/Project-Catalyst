// Photos are read from a public Google Drive folder on every page load.
// Add, replace or remove photos in that folder to update the site. No zip file is needed.
// Save the folder link or ID as VITE_DRIVE_FOLDER_ID (or DRIVE_FOLDER_ID) and a
// Google Drive API key as VITE_GOOGLE_DRIVE_API_KEY (or GOOGLE_DRIVE_API_KEY).
// Use a browser key limited to the Drive API.
import { useEffect, useSyncExternalStore } from "react";
import { assetUrl, content } from "./content";

/** Accept a folder ID or a full Google Drive folder link. */
function parseFolderId(value: string | undefined) {
  const raw = (value ?? "").trim();
  if (!raw) return "";
  const match = raw.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : raw.replace(/[?#].*$/, "");
}

// Public folder link. The env value is used only if it looks like a real folder ID.
const DEFAULT_DRIVE_FOLDER_ID = "1LdY7_4kKAL8ZRxMM7mCzrXz2MSgYOgze";
const envFolderId = parseFolderId(
  (import.meta.env.VITE_DRIVE_FOLDER_ID || import.meta.env.DRIVE_FOLDER_ID) as string | undefined,
);
const DRIVE_FOLDER_ID = envFolderId.length >= 25 ? envFolderId : DEFAULT_DRIVE_FOLDER_ID;
const DRIVE_API_KEY =
  (
    (import.meta.env.VITE_GOOGLE_DRIVE_API_KEY || import.meta.env.GOOGLE_DRIVE_API_KEY) as
      | string
      | undefined
  )?.trim() || "";
const DRIVE_API = "https://www.googleapis.com/drive/v3/files";

const IMAGE_EXTENSION = /\.(jpe?g|png|webp|gif|avif)$/i;
// The browser loads Drive photos as plain image links. 2400 px wide keeps full
// quality on the page and keeps the aspect ratio (no crop).
const DRIVE_IMAGE_WIDTH = "2400";

function driveImageUrl(fileId: string) {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${DRIVE_IMAGE_WIDTH}`;
}

/** Match names without caring about folder, case, or `jpeg` vs `jpg` / `JPG`. */
export function imageKey(path: string) {
  const clean = path.split("?")[0].split("#")[0];
  const name = clean.slice(clean.lastIndexOf("/") + 1).toLowerCase();
  return name.replace(/\.jpeg$/, ".jpg");
}

const reservedKeys = new Set(
  [
    ...content.team.map((member) => member.photo),
    ...content.showcase.slides.map((slide) => (slide.kind === "showcase" ? slide.image : undefined)),
    content.teamPhoto.image,
    content.workPhoto.image,
    content.aboutPhoto.image,
    content.donations.qrImage,
    content.donations.sourceImage,
  ]
    .filter((path): path is string => Boolean(path))
    .map(imageKey),
);

type DriveFile = { id: string; name: string; mimeType?: string; modifiedTime?: string; size?: string };

function isImageFile(file: DriveFile) {
  const base = file.name.replace(/\\/g, "/").split("/").pop() ?? "";
  if (!base || base.startsWith(".")) return false;
  if (file.mimeType === "application/vnd.google-apps.folder") return false;
  return IMAGE_EXTENSION.test(base);
}

const byName = (a: DriveFile, b: DriveFile) =>
  a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
const byModified = (a: DriveFile, b: DriveFile) =>
  (a.modifiedTime ?? "").localeCompare(b.modifiedTime ?? "");

/** List every file directly inside the folder, following page tokens. */
async function listFolderFiles(folderId: string): Promise<DriveFile[]> {
  const files: DriveFile[] = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false`,
      fields: "nextPageToken,files(id,name,mimeType,modifiedTime,size)",
      pageSize: "1000",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
      key: DRIVE_API_KEY,
    });
    if (pageToken) params.set("pageToken", pageToken);
    const response = await fetch(`${DRIVE_API}?${params}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Google Drive returned ${response.status}.`);
    const data = (await response.json()) as { files?: DriveFile[]; nextPageToken?: string };
    files.push(...(data.files ?? []));
    pageToken = data.nextPageToken ?? "";
  } while (pageToken);
  return files;
}

type DriveImages = { images: Record<string, string>; showcase: string[] };
const SHOWCASE_COUNT = 8;

/** FNV-1a hash. Seeds the random showcase pick from the latest session. */
function hashString(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pick up to 8 random photos from the latest session. The latest session is the
 * newest upload date in the folder. The pick stays the same until newer photos
 * arrive: their new date or files change the seed and re-roll the set.
 */
function pickShowcasePhotos(imageFiles: DriveFile[], reserved: Map<string, DriveFile>) {
  const reservedIds = new Set([...reserved.values()].map((file) => file.id));
  const candidates = imageFiles.filter(
    (file) => !reservedIds.has(file.id) && !reservedKeys.has(imageKey(file.name)),
  );

  // Skip duplicate names (for example `photo.JPG` and `photo.jpeg`); keep the largest file.
  const byBase = new Map<string, DriveFile>();
  for (const file of candidates) {
    const base = file.name.replace(/\.[^.]+$/, "").trim().toLowerCase();
    const current = byBase.get(base);
    const size = Number(file.size ?? 0);
    const currentSize = Number(current?.size ?? 0);
    if (!current || size > currentSize || (size === currentSize && current && byModified(file, current) > 0)) {
      byBase.set(base, file);
    }
  }
  const unique = [...byBase.values()];

  const dayOf = (file: DriveFile) => (file.modifiedTime ?? "").slice(0, 10);
  const latestDay = unique.reduce((latest, file) => (dayOf(file) > latest ? dayOf(file) : latest), "");
  const latest = (latestDay ? unique.filter((file) => dayOf(file) === latestDay) : unique).sort(byName);
  if (latest.length === 0) return [];

  const seed = hashString(latest.map((file) => `${file.id}:${file.modifiedTime ?? ""}`).join("|"));
  const random = seededRandom(seed);
  const pool = [...latest];
  const picked: DriveFile[] = [];
  while (picked.length < SHOWCASE_COUNT && pool.length > 0) {
    const [file] = pool.splice(Math.floor(random() * pool.length), 1);
    picked.push(file);
  }
  return picked.sort(byName);
}

async function fetchDriveImages(): Promise<DriveImages> {
  const listed = await listFolderFiles(DRIVE_FOLDER_ID);
  const imageFiles = listed.filter(isImageFile);

  // Known team and group photos are reserved. If the folder has two files with
  // the same name, use the newest one.
  const reserved = new Map<string, DriveFile>();
  for (const file of [...imageFiles].sort(byModified)) {
    const key = imageKey(file.name);
    if (reservedKeys.has(key)) reserved.set(key, file);
  }

  // The carousel gets 8 random photos from the latest session. With 8 portraits
  // from this list, the showcase keeps 16 slides in total.
  const images: Record<string, string> = {};
  for (const [key, file] of reserved) {
    images[key] = driveImageUrl(file.id);
  }
  const showcase = pickShowcasePhotos(imageFiles, reserved).map((file) => driveImageUrl(file.id));

  if (Object.keys(images).length === 0 && showcase.length === 0) {
    throw new Error("No images were found in the Google Drive folder.");
  }
  return { images, showcase };
}

type DriveState = {
  status: "idle" | "loading" | "ready" | "error";
  images: Record<string, string>;
  showcase: string[];
};

let state: DriveState = { status: "idle", images: {}, showcase: [] };
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(next: DriveState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function loadDriveImages() {
  if (loadPromise) return loadPromise;
  if (!DRIVE_FOLDER_ID || !DRIVE_API_KEY) {
    console.warn("Google Drive folder is not connected yet. Save VITE_DRIVE_FOLDER_ID and VITE_GOOGLE_DRIVE_API_KEY in project secrets. Local fallback images are used for now.");
    setState({ status: "error", images: {}, showcase: [] });
    loadPromise = Promise.resolve();
    return loadPromise;
  }
  setState({ ...state, status: "loading" });
  loadPromise = fetchDriveImages()
    .then(({ images, showcase }) => {
      setState({ status: "ready", images, showcase });
    })
    .catch((error) => {
      console.warn("Google Drive photos could not be loaded. Local fallback images are used.", error);
      setState({ status: "error", images: {}, showcase: [] });
    });
  return loadPromise;
}

/** Subscribe to the Drive photos. The folder is read once per page load. */
export function useDriveImages() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  useEffect(() => {
    void loadDriveImages();
  }, []);
  return snapshot;
}

/**
 * Resolve an image path: use the Google Drive copy once the folder is listed,
 * otherwise fall back to the local copy in `public/` while the folder loads or
 * if Drive is unavailable. Full URLs pass through.
 */
export function useImageUrl(path: string) {
  const { images } = useDriveImages();
  if (!path) return "";
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return images[imageKey(path)] ?? assetUrl(path);
}
