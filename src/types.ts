export type Repository = {
  id: number;
  full_name: string;
  html_url: string;
  description: string | null;
};

export type SearchResponse = {
  total_count: number;
  items: Repository[];
};
