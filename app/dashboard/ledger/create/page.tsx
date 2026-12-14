import { fetchActiveResidentsList } from '@/app/lib/data';
import CreateLedgerForm from './form';
import { lusitana } from '@/app/ui/fonts';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Log Monthly Fee',
};

export const dynamic = 'force-dynamic';

export default async function Page() {
  const residents = await fetchActiveResidentsList();

  return (
    <main className="max-w-2xl">
      <h1 className={`${lusitana.className} mb-6 text-2xl font-bold`}>
        Log Monthly Fee &amp; Payment
      </h1>
      <CreateLedgerForm residents={residents} />
    </main>
  );
}