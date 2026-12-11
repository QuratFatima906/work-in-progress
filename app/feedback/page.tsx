import { tasks } from '@/lib/curriculum';
import { FeedbackForm } from './form';

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ task?: string }> }) {
  const { task } = await searchParams;
  return <FeedbackForm task={tasks.find(({ id }) => id === task)} />;
}
