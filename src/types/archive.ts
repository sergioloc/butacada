export type MediaKind = "movie" | "series";

export type PosterTheme =
  | "desert"
  | "mist"
  | "rose"
  | "hotel"
  | "court"
  | "acid"
  | "winter"
  | "heron"
  | "aftersun"
  | "rhythm"
  | "glass"
  | "ember"
  | "shogun"
  | "fleabag"
  | "slow-horses"
  | "blue-eye"
  | "succession";

export interface ArchiveRecord {
  id: string;
  title: string;
  originalTitle?: string;
  releaseYear: number;
  genre: string;
  watchedYear: number;
  watchedAt: string;
  rating?: number;
  note?: string;
  art: PosterTheme;
  coverTitle: string;
  seasonLabel?: string;
}

export interface ArchiveItem extends ArchiveRecord {
  kind: MediaKind;
}

export interface SummaryStat {
  label: string;
  value: string;
  detail: string;
  icon: string;
  accent: "primary" | "secondary" | "tertiary";
}
