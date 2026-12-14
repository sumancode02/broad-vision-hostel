'use server';

import { z } from 'zod';
import postgres from 'postgres';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { signIn } from '@/auth';
import { AuthError } from 'next-auth';
import { ActionState } from './definitions';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn('credentials', formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid credentials.';
        default:
          return 'Something went wrong.';
      }
    }
    throw error;
  }
}

const ResidentSchema = z.object({
  residentCode: z.string().min(2, 'Resident ID is required (e.g. R-010)'),
  fullName: z.string().min(2, 'Full name is required'),
  room: z.string().min(1, 'Room number is required'),
  phone: z.string().min(5, 'Phone number is required'),
  checkInDate: z.string().min(1, 'Check-in date is required'),
  billingType: z.enum(['Monthly', 'Daily']),
  standardRate: z.coerce.number().positive('Standard rate must be greater than 0'),
  admissionFee: z.coerce.number().min(0).default(0),
});

export async function createResident(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const validated = ResidentSchema.safeParse({
    residentCode: formData.get('residentCode'),
    fullName: formData.get('fullName'),
    room: formData.get('room'),
    phone: formData.get('phone'),
    checkInDate: formData.get('checkInDate'),
    billingType: formData.get('billingType'),
    standardRate: formData.get('standardRate'),
    admissionFee: formData.get('admissionFee') || 0,
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      message: 'Please fix the highlighted fields.',
    };
  }

  const d = validated.data;

  try {
    await sql`
      INSERT INTO residents (
        resident_code, full_name, room, phone, check_in_date,
        billing_type, standard_rate, admission_fee, status
      ) VALUES (
        ${d.residentCode}, ${d.fullName}, ${d.room}, ${d.phone}, ${d.checkInDate},
        ${d.billingType}, ${d.standardRate}, ${d.admissionFee}, 'Active'
      )
    `;
  } catch (error) {
    return { message: 'Database Error: Could not add resident (Resident ID may already exist).' };
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/residents');
  redirect('/dashboard/residents');
}

export async function toggleResidentStatus(id: string, currentStatus: string) {
  const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
  const checkOut = nextStatus === 'Inactive' ? new Date().toISOString().slice(0, 10) : null;

  await sql`
    UPDATE residents
    SET status = ${nextStatus}, check_out_date = ${checkOut}
    WHERE id = ${id}
  `;

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/residents');
}

const LedgerSchema = z.object({
  billingMonth: z.string().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM format (e.g. 2026-12)'),
  residentId: z.string().uuid('Please select a resident'),
  daysStayed: z.coerce.number().int().min(1, 'Minimum 1 day').max(31, 'Maximum 31 days'),
  extraCharges: z.coerce.number().min(0).default(0),
  amountPaid: z.coerce.number().min(0).default(0),
  paymentDate: z.string().optional(),
  paymentMethod: z.enum(['Cash', 'Bank', 'eSewa', 'None']).default('None'),
});

export async function createLedgerEntry(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const validated = LedgerSchema.safeParse({
    billingMonth: formData.get('billingMonth'),
    residentId: formData.get('residentId'),
    daysStayed: formData.get('daysStayed'),
    extraCharges: formData.get('extraCharges') || 0,
    amountPaid: formData.get('amountPaid') || 0,
    paymentDate: formData.get('paymentDate') || undefined,
    paymentMethod: formData.get('paymentMethod') || 'None',
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      message: 'Please fix the highlighted fields.',
    };
  }

  const d = validated.data;

  try {
    const [resident] = await sql<{ billing_type: string; standard_rate: number }[]>`
      SELECT billing_type, standard_rate::float FROM residents WHERE id = ${d.residentId}
    `;

    if (!resident) {
      return { message: 'Selected resident was not found.' };
    }

    // Replicates your Excel formula for Monthly vs Daily & prorated days
    let currentMonthFee = resident.standard_rate;
    if (resident.billing_type === 'Daily') {
      currentMonthFee = d.daysStayed * resident.standard_rate;
    } else if (d.daysStayed < 30) {
      currentMonthFee = Math.round(((resident.standard_rate / 30) * d.daysStayed) * 100) / 100;
    }

    await sql`
      INSERT INTO ledger_entries (
        billing_month, resident_id, days_stayed, current_month_fee,
        extra_charges, amount_paid, payment_date, payment_method
      ) VALUES (
        ${d.billingMonth}, ${d.residentId}, ${d.daysStayed}, ${currentMonthFee},
        ${d.extraCharges}, ${d.amountPaid}, ${d.paymentDate || null}, ${d.paymentMethod}
      )
    `;
  } catch (error) {
    return { message: 'Database Error: Failed to save ledger entry.' };
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/ledger');
  redirect('/dashboard/ledger');
}

export async function deleteLedgerEntry(id: string) {
  await sql`DELETE FROM ledger_entries WHERE id = ${id}`;
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/ledger');
}