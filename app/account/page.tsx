import { AccountSettings } from './settings';

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const { returnTo } = await searchParams;
  const destination = returnTo?.startsWith('/') && !/^[/][\/\\]/.test(returnTo) ? returnTo : '/';

  return <AccountSettings destination={destination} />;
}
