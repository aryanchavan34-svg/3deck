export type Track = {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { name: string; images?: { url: string }[] };
  duration_ms: number;
  uri: string;
};

export type SpotifyProfile = {
  id: string;
  display_name: string;
  images?: { url: string }[];
  product?: string;
};