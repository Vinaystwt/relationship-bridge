import { GitHubUser, SharedSignal } from './types';

const BASE = 'https://api.github.com';

const headers = {
  Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  Accept: 'application/vnd.github+json',
};

export async function getUser(username: string): Promise<GitHubUser | null> {
  try {
    const res = await fetch(`${BASE}/users/${username}`, { headers });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getStarred(username: string): Promise<string[]> {
  try {
    const res = await fetch(
      `${BASE}/users/${username}/starred?per_page=100`,
      { headers }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.map((r: any) => r.full_name);
  } catch {
    return [];
  }
}

async function getRepos(username: string): Promise<any[]> {
  try {
    const res = await fetch(
      `${BASE}/users/${username}/repos?per_page=100&sort=updated`,
      { headers }
    );
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function findSignals(
  usernameA: string,
  usernameB: string
): Promise<SharedSignal[]> {
  const signals: SharedSignal[] = [];

  const [starredA, starredB, reposA, reposB] = await Promise.all([
    getStarred(usernameA),
    getStarred(usernameB),
    getRepos(usernameA),
    getRepos(usernameB),
  ]);

  // Find repos both have starred
  const setStarredA = new Set(starredA);
  const sharedStars = starredB.filter((r) => setStarredA.has(r));
  sharedStars.slice(0, 4).forEach((repo) => {
    signals.push({
      type: 'repo',
      label: `⭐ ${repo.split('/')[1]}`,
      url: `https://github.com/${repo}`,
    });
  });

  // Find shared programming languages
  const langsA = new Set(
    reposA.map((r: any) => r.language).filter(Boolean)
  );
  const langsB = reposB
    .map((r: any) => r.language)
    .filter(Boolean)
    .filter((l: string) => langsA.has(l));
  const uniqueLangs = [...new Set(langsB)].slice(0, 3);
  uniqueLangs.forEach((lang: string) => {
    signals.push({ type: 'language', label: `{ } ${lang}` });
  });

  // Find shared topics
  const topicsA = new Set(
    reposA.flatMap((r: any) => r.topics || [])
  );
  const sharedTopics = [
    ...new Set(
      reposB
        .flatMap((r: any) => r.topics || [])
        .filter((t: string) => topicsA.has(t))
    ),
  ].slice(0, 3);
  sharedTopics.forEach((topic: string) => {
    signals.push({ type: 'topic', label: `# ${topic}` });
  });

  return signals;
}