export type MediaKind = "movie" | "series";

export interface ArchiveRecord {
  id: string;
  title: string;
  releaseYear: number;
  genre: string;
  cover: string;
  watchedAt: string;
  rating?: number | "";
  note?: string;
  synopsis?: string;
  trailer?: string;
  seasonLabel?: string;
}

export interface ArchiveItem extends ArchiveRecord {
  kind: MediaKind;
  watchedYear: number;
}

export interface SummaryStat {
  label: string;
  value: string;
  detail: string;
  icon: string;
  accent: "primary" | "secondary" | "tertiary";
}
