import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DoneButton, ExternalLink, Notes } from '@/components/ui';
import { curriculum, tasks } from '@/lib/curriculum';

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => tasks.map((t) => ({ id: t.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: tasks.find((t) => t.id === id)?.title };
}

export default async function TaskPage({ params }: Props) {
  const { id } = await params;
  const i = tasks.findIndex((t) => t.id === id);
  if (i < 0) notFound();
  const t = tasks[i];
  const week = curriculum.weeks.find((w) => w.week === t.week)!;
  const prev = tasks[i - 1];
  const next = tasks[i + 1];
  return (
    <article>
      <p className="text-sm text-muted">Week {t.week}: {week.title} · Day {t.day} · {t.estimatedMinutes} min</p>
      <h1 className="mt-2">{t.title}</h1>
      <p className="prose mt-2"><span className="text-muted">Week objective: </span>{week.objective}</p>
      <section className="mt-8"><h2>Learning activity</h2><p className="prose mt-1">{t.learning}</p></section>
      <section className="mt-6"><h2>Practical assignment</h2><p className="prose mt-1">{t.assignment}</p></section>
      <section className="mt-6"><h2>Resources</h2>
        <ul className="mt-1">{t.resources.map((r) => <li key={r.url}><ExternalLink href={r.url}>{r.title}</ExternalLink></li>)}</ul>
      </section>
      <div className="mt-10 space-y-6 border-t border-line pt-10">
        <Notes kind="taskNotes" id={t.id} label="Notes" />
        <DoneButton id={t.id} />
      </div>
      {week.tasks.at(-1)?.id === t.id && (
        <section className="mt-10 space-y-4 border-t border-line pt-10">
          <div><h2>Week {t.week} deliverable</h2><p className="prose mt-1">{week.deliverable}</p></div>
          <Notes kind="deliverableNotes" id={week.id} label="Deliverable notes" />
        </section>
      )}
      <nav aria-label="Tasks" className="mt-10 flex flex-wrap justify-end gap-3 border-t border-line pt-10">
        {prev && <Link className="btn" href={`/tasks/${prev.id}`}>Previous<span className="sr-only">: {prev.title}</span></Link>}
        {next && <Link className="btn" href={`/tasks/${next.id}`}>Next task<span className="sr-only">: {next.title}</span></Link>}
      </nav>
    </article>
  );
}
