import { notFound } from 'next/navigation';
import { days } from '@/lib/curriculum';
import { EtsyDay } from './etsy-day';

export const dynamicParams = false;
export const generateStaticParams = () => days.map(({ id }) => ({ id }));

export default async function DayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = days.findIndex((day) => day.id === id);
  if (index < 0) {
    notFound();
  }
  return <EtsyDay index={index} />;
}
