import { ExhibitionHallClient } from '@/components/ExhibitionHallClient';
import { getAllProjects, getHallStats, getSettings } from '@/lib/catalog';

export default function HomePage() {
  const settings = getSettings();
  const projects = getAllProjects();
  const stats = getHallStats();

  return (
    <ExhibitionHallClient
      settings={settings}
      initialProjects={projects}
      stats={stats}
    />
  );
}
