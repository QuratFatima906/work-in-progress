import { lessons } from '@/lib/lesson-links';
import { FeedbackForm } from './form';

export const metadata = { title: 'Feedback' };

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ task?: string }> }) {
  const { task } = await searchParams;
  return <FeedbackForm task={lessons.find(({ id }) => id === task)} />;
}
