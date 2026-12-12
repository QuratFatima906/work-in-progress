import { ResourceSection } from '@/components/resource-section';
import { phases } from '@/lib/curriculum';

export const metadata = { title: 'Etsy resources' };

export default function EtsyResources() {
  return (
    <>
      <h1>Resources</h1>
      {phases.map(({ title, days }) => {
        const links = days.flatMap((day) => day.resources);
        const unique = new Map(links.map((link) => [link.url, link]));
        return <ResourceSection key={title} title={title} items={[...unique.values()]} />;
      })}
    </>
  );
}
