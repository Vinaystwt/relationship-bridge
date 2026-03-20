export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  html_url: string;
}

export interface SharedSignal {
  type: 'repo' | 'language' | 'topic';
  label: string;
  url?: string;
}

export interface ConnectionResult {
  found: boolean;
  userA?: GitHubUser;
  userB?: GitHubUser;
  signals: SharedSignal[];
  summary: string;
  error?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'person' | 'signal';
  avatar?: string;
  url?: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphLink {
  source: string;
  target: string;
  label: string;
}