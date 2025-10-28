export type Genre = {
  id: number;
  name: string;
};

export type Movie = {
  id: string;
  title: string;
  overview: string;
  posterUrl: string;
  backdropUrl: string;
  releaseDate: string;
  voteAverage: number;
  tagline?: string;
  runtime?: number | null;
  genres?: Genre[];
};
