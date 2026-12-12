import { ExternalLink } from './ui';

export function ResourceSection({ title, items }: { title: string; items: { title: string; url: string; detail?: string }[] }) {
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
