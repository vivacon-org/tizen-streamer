// Core Movie entity - platform independent
export interface Movie {
  _id: string;
  name: string;
  slug: string;
  origin_name: string;
  poster_url: string;
  thumb_url: string;
  year: number;
  type?: 'single' | 'series' | 'hoathinh';
  time?: string;
  episode_current?: string;
  episode_total?: string;
  quality?: string;
  lang?: string;
  category?: Category[];
  country?: Country[];
  tmdb?: TMDBInfo;
}

export interface MovieDetail extends Movie {
  content: string;
  status: string;
  trailer_url?: string;
  actor: string[];
  director: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Country {
  id: string;
  name: string;
  slug: string;
}

export interface TMDBInfo {
  type: string | null;
  id: string | null;
  vote_average: number;
}
