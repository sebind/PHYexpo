import { ExhibitionHallClient } from '@/components/ExhibitionHallClient';
import { getAllProjects, getSettings } from '@/lib/catalog';

export default function HomePage() {
  const settings = getSettings();
  const projects = getAllProjects();

  return <ExhibitionHallClient settings={settings} initialProjects={projects} />;
}
