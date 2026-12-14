import { fetchHostelDashboardStats } from '@/app/lib/data';
import { lusitana } from '@/app/ui/fonts';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default async function Page(props: {
  searchParams?: Promise<{ month?: string }>;
}) {
  const searchParams = await props.searchParams;
  const stats = await fetchHostelDashboardStats(searchParams?.month);

  return (
    <main>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className={`${lusitana.className} text-2xl font-bold md:text-3xl`}>
            Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Showing monthly metrics for{' '}
            <span className="font-semibold text-gray-700">
              {stats.activeMonth}
            </span>
          </p>
        </div>

        <form method="GET" className="flex items-center gap-2">
          <label htmlFor="month" className="text-sm font-medium text-gray-700">
            Month:
          </label>
          <input
            id="month"
            name="month"
            type="month"
            defaultValue={stats.activeMonth}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            Filter
          </button>
        </form>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-gray-50 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-gray-500">
            Active Residents
          </p>
          <p className={`${lusitana.className} mt-4 rounded-xl bg-white py-6 text-center text-2xl font-bold`}>
            {stats.activeResidents}
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-gray-500">
            Monthly Billed ({stats.activeMonth})
          </p>
          <p className={`${lusitana.className} mt-4 rounded-xl bg-white py-6 text-center text-2xl font-bold`}>
            NPR {stats.monthlyBilled.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-gray-500">
            Collected ({stats.activeMonth})
          </p>
          <p className={`${lusitana.className} mt-4 rounded-xl bg-white py-6 text-center text-2xl font-bold text-green-700`}>
            NPR {stats.monthlyCollected.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-gray-500">
            Total Net Pending Dues
          </p>
          <p className={`${lusitana.className} mt-4 rounded-xl bg-white py-6 text-center text-2xl font-bold text-amber-700`}>
            NPR {stats.totalNetPendingDues.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Monthly Billing & Collection Trend */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-gray-50 p-5 shadow-sm">
          <h2 className={`${lusitana.className} mb-4 text-lg font-bold`}>
            Monthly Billing &amp; Collection Trend
          </h2>
          {stats.trend.length === 0 ? (
            <p className="rounded-lg bg-white p-6 text-center text-sm text-gray-500">
              No ledger entries recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg bg-white">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Month</th>
                    <th className="px-4 py-3">Residents</th>
                    <th className="px-4 py-3">Days</th>
                    <th className="px-4 py-3">Billed</th>
                    <th className="px-4 py-3">Collected</th>
                    <th className="px-4 py-3">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {stats.trend.map((item) => {
                    const rate =
                      item.new_charges_billed > 0
                        ? Math.round(
                            (item.amount_collected / item.new_charges_billed) * 100
                          )
                        : 0;
                    return (
                      <tr key={item.billing_month}>
                        <td className="px-4 py-3 font-medium">{item.billing_month}</td>
                        <td className="px-4 py-3">{item.residents_billed}</td>
                        <td className="px-4 py-3">{item.total_days}</td>
                        <td className="px-4 py-3">NPR {item.new_charges_billed.toLocaleString()}</td>
                        <td className="px-4 py-3 text-green-700">NPR {item.amount_collected.toLocaleString()}</td>
                        <td className="px-4 py-3 font-semibold">{rate}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Collections by Payment Method */}
        <div className="rounded-xl bg-gray-50 p-5 shadow-sm">
          <h2 className={`${lusitana.className} mb-4 text-lg font-bold`}>
            Collections by Payment Method
          </h2>
          {stats.collectionsByMethod.length === 0 ? (
            <p className="rounded-lg bg-white p-6 text-center text-sm text-gray-500">
              No payments collected yet.
            </p>
          ) : (
            <div className="space-y-3 rounded-lg bg-white p-4">
              {stats.collectionsByMethod.map((m) => (
                <div
                  key={m.payment_method}
                  className="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0"
                >
                  <span className="font-medium text-gray-700">{m.payment_method}</span>
                  <span className="font-semibold text-gray-900">
                    NPR {m.total_collected.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}