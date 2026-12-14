'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { createResident } from '@/app/lib/actions';
import { ActionState } from '@/app/lib/definitions';
import { lusitana } from '@/app/ui/fonts';

export default function Page() {
  const initialState: ActionState = { message: null, errors: {} };
  const [state, formAction] = useActionState(createResident, initialState);

  return (
    <main className="max-w-2xl">
      <h1 className={`${lusitana.className} mb-6 text-2xl font-bold`}>
        Add New Hostel Resident
      </h1>

      <form action={formAction} className="space-y-4 rounded-xl bg-gray-50 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="residentCode" className="block text-sm font-medium text-gray-700">
              Resident ID
            </label>
            <input
              id="residentCode"
              name="residentCode"
              type="text"
              placeholder="e.g. R-010"
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />
            {state.errors?.residentCode && (
              <p className="mt-1 text-xs text-red-600">{state.errors.residentCode[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="e.g. Rohan Thapa"
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />
            {state.errors?.fullName && (
              <p className="mt-1 text-xs text-red-600">{state.errors.fullName[0]}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="room" className="block text-sm font-medium text-gray-700">
              Room Number
            </label>
            <input
              id="room"
              name="room"
              type="text"
              placeholder="e.g. 203-A"
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />
            {state.errors?.room && (
              <p className="mt-1 text-xs text-red-600">{state.errors.room[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
              Phone Number
            </label>
            <input
              id="phone"
              name="phone"
              type="text"
              placeholder="+977-98XXXXXXXX"
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />
            {state.errors?.phone && (
              <p className="mt-1 text-xs text-red-600">{state.errors.phone[0]}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="checkInDate" className="block text-sm font-medium text-gray-700">
              Check-In Date
            </label>
            <input
              id="checkInDate"
              name="checkInDate"
              type="date"
              defaultValue={new Date().toISOString().slice(0, 10)}
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />
            {state.errors?.checkInDate && (
              <p className="mt-1 text-xs text-red-600">{state.errors.checkInDate[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="billingType" className="block text-sm font-medium text-gray-700">
              Billing Type
            </label>
            <select
              id="billingType"
              name="billingType"
              defaultValue="Monthly"
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Monthly">Monthly</option>
              <option value="Daily">Daily</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="standardRate" className="block text-sm font-medium text-gray-700">
              Standard Rate (NPR)
            </label>
            <input
              id="standardRate"
              name="standardRate"
              type="number"
              step="0.01"
              placeholder="12500"
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />
            {state.errors?.standardRate && (
              <p className="mt-1 text-xs text-red-600">{state.errors.standardRate[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="admissionFee" className="block text-sm font-medium text-gray-700">
              Admission Fee (NPR)
            </label>
            <input
              id="admissionFee"
              name="admissionFee"
              type="number"
              step="0.01"
              defaultValue={0}
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        {state.message && (
          <p className="text-sm font-medium text-red-600">{state.message}</p>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <Link
            href="/dashboard/residents"
            className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
          >
            Save Resident
          </button>
        </div>
      </form>
    </main>
  );
}