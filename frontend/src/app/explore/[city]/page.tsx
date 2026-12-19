import { redirect } from 'next/navigation';

export default async function CityExplorePage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  redirect(`/explore?city=${encodeURIComponent(city)}`);
}
