export interface RecentProject {
  id: string;
  title: string;
  openedAt: string;
}

function key(api: string) {
  return `gpss.recent-projects.v1:${api}`;
}

export function readRecentProjects(api: string): RecentProject[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key(api)) ?? '[]');
    return Array.isArray(stored)
      ? stored.filter((entry) => entry && typeof entry.id === 'string' && typeof entry.title === 'string' && typeof entry.openedAt === 'string')
      : [];
  } catch {
    return [];
  }
}

export function rememberProject(api: string, id: string, title?: string) {
  try {
    const records = readRecentProjects(api).filter((entry) => entry.id !== id);
    if (title) records.unshift({ id, title, openedAt: new Date().toISOString() });
    localStorage.setItem(key(api), JSON.stringify(records.slice(0, 10)));
  } catch {
    // History is optional in private browsing.
  }
}
