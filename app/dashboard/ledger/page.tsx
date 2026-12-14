import Link from 'next/link';
import { fetchFilteredLedger } from '@/app/lib/data';
import { deleteLedgerEntry } from '@/app/lib/actions';
import Search from '@/app/ui/search';
import { lusitana } from '@/app/ui/fonts';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Monthly Ledger',
};

export default async function Page(props: {
  searchParams?: Promise<{ query?: string; month?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || '';
  const month = searchParams?.month || '';
  const entries = await fetchFilteredLedger(query, month);

  return (
    <main className="w-full">
      <div className="flex items-center justify-between">
        <h1 className={`${lusitana.className} text-2xl font-bold`}>
          Monthly Fees &amp; Dues Ledger
        </h1>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 md:mt-6">
        <Search placeholder="Search resident, room, month (2026-12), or method..." />
        <Link
          href="/dashboard/ledger/create"
          className="flex h-10 shrink-0 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-500"
        >
          + Log Monthly Fee
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg bg-gray-50 p-2">
        <table className="min-w-full bg-white text-left text-sm">
          <thead className="border-b bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-3 py-3">Month</th>
              <th className="px-3 py-3">Resident</th>
              <th className="px-3 py-3">Room</th>
              <th className="px-3 py-3">Days</th>
              <th className="px-3 py-3">Month Fee</th>
              <th className="px-3 py-3">Extra</th>
              <th className="px-3 py-3">Payable</th>
              <th className="px-3 py-3">Paid</th>
              <th className="px-3 py-3">Closing Due</th>
              <th className="px-3 py-3">Method</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {entries.map((entry) => {
              const deleteAction = deleteLedgerEntry.bind(null, entry.id);
              return (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-medium">{entry.billing_month}</td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-gray-900">{entry.full_name}</div>
                    <div className="text-xs text-gray-500">{entry.resident_code}</div>
                  </td>
                  <td className="px-3 py-3">{entry.room}</td>
                  <td className="px-3 py-3">{entry.days_stayed}</td>
                  <td className="px-3 py-3">NPR {entry.current_month_fee.toLocaleString()}</td>
                  <td className="px-3 py-3">NPR {entry.extra_charges.toLocaleString()}</td>
                  <td className="px-3 py-3 font-semibold">NPR {entry.total_payable.toLocaleString()}</td>
                  <td className="px-3 py-3 text-green-600">NPR {entry.amount_paid.toLocaleString()}</td>
                  <td className="px-3 py-3 font-semibold text-amber-700">
                    NPR {entry.closing_due.toLocaleString()}
                  </td>
                  <td className="px-3 py-3">{entry.payment_method}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        entry.payment_status === 'Paid'
                          ? 'bg-green-100 text-green-700'
                          : entry.payment_status === 'Partial'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {entry.payment_status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <form action={deleteAction}>
                      <button
                        type="submit"
                        className="rounded border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
            {entries.length === 0 && (
              <tr>
                <td colSpan={12} className="px-4 py-8 text-center text-gray-500">
                  No ledger entries found. Click &ldquo;+ Log Monthly Fee&rdquo; to add one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}