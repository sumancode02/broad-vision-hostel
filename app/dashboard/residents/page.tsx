import Link from 'next/link';
import { fetchFilteredResidents } from '@/app/lib/data';
import { toggleResidentStatus } from '@/app/lib/actions';
import Search from '@/app/ui/search';
import { lusitana } from '@/app/ui/fonts';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Residents',
};

export default async function Page(props: {
  searchParams?: Promise<{ query?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || '';
  const residents = await fetchFilteredResidents(query);

  return (
    <main className="w-full">
      <div className="flex items-center justify-between">
        <h1 className={`${lusitana.className} text-2xl font-bold`}>
          Hostel Residents Directory
        </h1>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 md:mt-6">
        <Search placeholder="Search by ID, name, room, or phone..." />
        <Link
          href="/dashboard/residents/create"
          className="flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-500"
        >
          + Add Resident
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg bg-gray-50 p-2">
        <table className="min-w-full bg-white text-left text-sm">
          <thead className="border-b bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Full Name</th>
              <th className="px-4 py-3">Room</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Check-In</th>
              <th className="px-4 py-3">Billing</th>
              <th className="px-4 py-3">Standard Rate</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {residents.map((res) => {
              const toggleAction = toggleResidentStatus.bind(null, res.id, res.status);
              return (
                <tr key={res.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-semibold">{res.resident_code}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{res.full_name}</td>
                  <td className="px-4 py-3">{res.room}</td>
                  <td className="px-4 py-3 text-gray-600">{res.phone}</td>
                  <td className="px-4 py-3 text-gray-600">{res.check_in_date.slice(0, 10)}</td>
                  <td className="px-4 py-3">{res.billing_type}</td>
                  <td className="px-4 py-3 font-medium">NPR {res.standard_rate.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        res.status === 'Active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {res.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={toggleAction}>
                      <button
                        type="submit"
                        className="rounded border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
                      >
                        {res.status === 'Active' ? 'Mark Inactive' : 'Reactivate'}
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
            {residents.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                  No residents found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}