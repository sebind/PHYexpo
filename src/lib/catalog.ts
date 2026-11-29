import rawCatalog from '@/generated/catalog.json';
import type { ExhibitionData, ExhibitionSettings, Project } from './types';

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
