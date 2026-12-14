'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { createLedgerEntry } from '@/app/lib/actions';
import { ActionState, Resident } from '@/app/lib/definitions';

type ResidentOption = Pick<
  Resident,
  'id' | 'resident_code' | 'full_name' | 'room' | 'billing_type' | 'standard_rate'
>;

export default function CreateLedgerForm({
  residents,
}: {
  residents: ResidentOption[];
}) {
  const initialState: ActionState = { message: null, errors: {} };
  const [state, formAction] = useActionState(createLedgerEntry, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-xl bg-gray-50 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="billingMonth" className="block text-sm font-medium text-gray-700">
            Billing Month (YYYY-MM)
          </label>
          <input
            id="billingMonth"
            name="billingMonth"
            type="month"
            defaultValue={new Date().toISOString().slice(0, 7)}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          />
          {state.errors?.billingMonth && (
            <p className="mt-1 text-xs text-red-600">{state.errors.billingMonth[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="residentId" className="block text-sm font-medium text-gray-700">
            Select Resident
          </label>
          <select
            id="residentId"
            name="residentId"
            defaultValue=""
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            <option value="" disabled>
              -- Choose active resident --
            </option>
            {residents.map((r) => (
              <option key={r.id} value={r.id}>
                {r.resident_code} — {r.full_name} (Room {r.room} • NPR {r.standard_rate}/{r.billing_type})
              </option>
            ))}
          </select>
          {state.errors?.residentId && (
            <p className="mt-1 text-xs text-red-600">{state.errors.residentId[0]}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="daysStayed" className="block text-sm font-medium text-gray-700">
            Days Stayed
          </label>
          <input
            id="daysStayed"
            name="daysStayed"
            type="number"
            min={1}
            max={31}
            defaultValue={30}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-gray-500">
            Monthly fee prorates automatically if under 30 days.
          </p>
          {state.errors?.daysStayed && (
            <p className="mt-1 text-xs text-red-600">{state.errors.daysStayed[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="extraCharges" className="block text-sm font-medium text-gray-700">
            Extra Charges (NPR)
          </label>
          <input
            id="extraCharges"
            name="extraCharges"
            type="number"
            step="0.01"
            defaultValue={0}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="amountPaid" className="block text-sm font-medium text-gray-700">
            Amount Paid (NPR)
          </label>
          <input
            id="amountPaid"
            name="amountPaid"
            type="number"
            step="0.01"
            defaultValue={0}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700">
            Payment Method
          </label>
          <select
            id="paymentMethod"
            name="paymentMethod"
            defaultValue="eSewa"
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            <option value="eSewa">eSewa</option>
            <option value="Bank">Bank</option>
            <option value="Cash">Cash</option>
            <option value="None">None (Unpaid)</option>
          </select>
        </div>

        <div>
          <label htmlFor="paymentDate" className="block text-sm font-medium text-gray-700">
            Payment Date
          </label>
          <input
            id="paymentDate"
            name="paymentDate"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      {state.message && (
        <p className="text-sm font-medium text-red-600">{state.message}</p>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <Link
          href="/dashboard/ledger"
          className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
        >
          Cancel
        </Link>
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          Save Ledger Entry
        </button>
      </div>
    </form>
  );
}