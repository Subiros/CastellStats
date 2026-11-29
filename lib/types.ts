export type AccountType = "casteller" | "aficionat";
export type Profile = {
  id: string;
  username: string;
  full_name: string | null;
  bio: string | null;
  avatar_path: string | null;
  account_type: AccountType;
  home_colla_id: string | null;
  created_at: string;
};
export type Colla = {
  id: string;
  name: string;
  short_name: string | null;
  city: string;
  description: string | null;
  logo_path: string | null;
  founded_year: number | null;
  created_at: string;
};
export type Event = {
  id: string;
  name: string;
  event_date: string;
  city: string;
  venue: string | null;
  description: string | null;
  organizer_colla_id: string | null;
  created_by: string;
  status: "pending" | "official";
};
export type Castell = {
  id: string;
  code: string;
  name: string;
  family: string | null;
  difficulty: number | null;
};
export type Post = {
  id: string;
  user_id: string;
  body: string;
  created_at: string;
  username?: string;
  media_url?: string | null;
};
export type Me = Profile | null;
