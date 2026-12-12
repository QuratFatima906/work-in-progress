import { notFound } from 'next/navigation';
import { days } from '@/lib/curriculum';
import { EtsyDay } from './etsy-day';

export const dynamicParams = false;
export const generateStaticParams = () => days.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const day = days.find(item => item.id === id);
  return { title: day && `Etsy · Day ${day.number} · ${day.title}` };
}

export default async function DayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = days.findIndex((day) => day.id === id);
  if (index < 0) {
    notFound();
  }
  return <EtsyDay index={index} />;
}
