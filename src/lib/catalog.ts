import rawCatalog from '@/generated/catalog.json';
import type { ExhibitionData, ExhibitionSettings, HallStats, Project } from './types';

const catalog = rawCatalog as ExhibitionData;

export function getSettings(): ExhibitionSettings {
  return catalog.settings;
}

export function getAllProjects(): Project[] {
  return [...catalog.projects].sort((a, b) => a.boothNumber - b.boothNumber);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return catalog.projects.find((p) => p.slug === slug);
}

export function getHallStats(): HallStats {
  const projects = catalog.projects;
  const totalMembers = projects.reduce((sum, p) => sum + p.members.length, 0);
  const topics = new Set(projects.map((p) => p.topicTag).filter(Boolean));
  return {
    boothCount: projects.length,
    totalMembers,
    topicCount: topics.size,
  };
}
