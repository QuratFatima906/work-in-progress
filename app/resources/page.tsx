import type { Metadata } from 'next';
import { ResourceSection } from '@/components/resource-section';
import { curriculum, tasks } from '@/lib/curriculum';

export const metadata: Metadata = { title: 'Resources' };
const { books, talks } = curriculum.library;
// Same link under two titles stays listed twice; only exact repeats merge.
const taskLinks = [...new Map(tasks.flatMap((t) => t.resources).map((r) => [`${r.url}|${r.title}`, r])).values()];

export default function Resources() {
  return (
    <>
      <h1>Resources</h1>
      <ResourceSection title="Books" items={books.map((b) => ({ ...b, detail: `${b.author} · ${b.recommendedFor}` }))} />
      <ResourceSection title="Talks" items={talks.map((t) => ({ ...t, detail: t.speaker }))} />
      <ResourceSection title="Task links" items={taskLinks} />
    </>
  );
}
