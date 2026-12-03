import type { Metadata } from 'next';
import { ExternalLink } from '@/components/ui';
import { curriculum, tasks } from '@/lib/curriculum';

export const metadata: Metadata = { title: 'Resources' };
const { books, talks } = curriculum.library;
// Same link under two titles stays listed twice; only exact repeats merge.
const taskLinks = [...new Map(tasks.flatMap((t) => t.resources).map((r) => [`${r.url}|${r.title}`, r])).values()];

function Section({ title, items }: { title: string; items: { title: string; url: string; detail?: string }[] }) {
  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2>{title}</h2>
      <ul className="mt-3 space-y-3">
        {items.map((r) => (
          <li key={`${r.url}|${r.title}`}>
            <ExternalLink href={r.url}>{r.title}</ExternalLink>
            {r.detail && <p className="text-sm text-muted">{r.detail}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Resources() {
  return (
    <>
      <h1>Resources</h1>
      <Section title="Books" items={books.map((b) => ({ ...b, detail: `${b.author} · ${b.recommendedFor}` }))} />
      <Section title="Talks" items={talks.map((t) => ({ ...t, detail: t.speaker }))} />
      <Section title="Task links" items={taskLinks} />
    </>
  );
}
