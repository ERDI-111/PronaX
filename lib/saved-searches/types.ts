export interface SavedSearchFilters {
  q?: string;
  tipi?: 'shitje' | 'qira';
  kategoria?: string;
  komuna?: string;
  cmimi_min?: number;
  cmimi_max?: number;
}

export interface SavedSearchRecord {
  id: string;
  user_id: string;
  email: string;
  name: string;
  filters: SavedSearchFilters;
  notify_email: boolean;
  is_active: boolean;
  match_count: number;
  last_notified_at?: string | null;
  unsubscribe_token: string;
  created_at: string;
}
