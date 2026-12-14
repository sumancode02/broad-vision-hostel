import postgres from 'postgres';
import {
  Resident,
  LedgerEntryWithResident,
  MonthlyTrendItem,
  MethodCollectionItem,
} from './definitions';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export async function fetchHostelDashboardStats(selectedMonth?: string) {
  try {
    // Default to latest billing month in ledger or current YYYY-MM
    const latestMonthRows = await sql<{ billing_month: string }[]>`
      SELECT billing_month FROM ledger_entries
      ORDER BY billing_month DESC
      LIMIT 1
    `;
    const activeMonth =
      selectedMonth ||
      latestMonthRows[0]?.billing_month ||
      new Date().toISOString().slice(0, 7);

    const [activeResRow] = await sql<{ count: string }[]>`
      SELECT COUNT(*)::text AS count
      FROM residents
      WHERE status = 'Active'
    `;

    const [monthlyStats] = await sql<{
      monthly_billed: string;
      monthly_collected: string;
    }[]>`
      SELECT
        COALESCE(SUM(current_month_fee + extra_charges), 0)::text AS monthly_billed,
        COALESCE(SUM(amount_paid), 0)::text AS monthly_collected
      FROM ledger_entries
      WHERE billing_month = ${activeMonth}
    `;

    const [netDueRow] = await sql<{ total_net_due: string }[]>`
      SELECT
        COALESCE(SUM(current_month_fee + extra_charges - amount_paid), 0)::text AS total_net_due
      FROM ledger_entries
    `;

    const trend = await sql<MonthlyTrendItem[]>`
      SELECT
        billing_month,
        COUNT(*)::int AS residents_billed,
        COALESCE(SUM(days_stayed), 0)::int AS total_days,
        COALESCE(SUM(current_month_fee + extra_charges), 0)::float AS new_charges_billed,
        COALESCE(SUM(amount_paid), 0)::float AS amount_collected
      FROM ledger_entries
      GROUP BY billing_month
      ORDER BY billing_month DESC
      LIMIT 6
    `;

    const collectionsByMethod = await sql<MethodCollectionItem[]>`
      SELECT
        COALESCE(NULLIF(payment_method, 'None'), 'Unassigned') AS payment_method,
        COALESCE(SUM(amount_paid), 0)::float AS total_collected
      FROM ledger_entries
      WHERE amount_paid > 0
      GROUP BY payment_method
      ORDER BY total_collected DESC
    `;

    return {
      activeMonth,
      activeResidents: Number(activeResRow?.count ?? 0),
      monthlyBilled: Number(monthlyStats?.monthly_billed ?? 0),
      monthlyCollected: Number(monthlyStats?.monthly_collected ?? 0),
      totalNetPendingDues: Number(netDueRow?.total_net_due ?? 0),
      trend: trend.reverse(),
      collectionsByMethod,
    };
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch hostel dashboard statistics.');
  }
}

export async function fetchFilteredResidents(query: string) {
  try {
    const residents = await sql<Resident[]>`
      SELECT
        id,
        resident_code,
        full_name,
        room,
        phone,
        check_in_date::text,
        check_out_date::text,
        billing_type,
        standard_rate::float,
        admission_fee::float,
        status
      FROM residents
      WHERE
        resident_code ILIKE ${`%${query}%`} OR
        full_name ILIKE ${`%${query}%`} OR
        room ILIKE ${`%${query}%`} OR
        phone ILIKE ${`%${query}%`} OR
        status ILIKE ${`%${query}%`}
      ORDER BY status ASC, resident_code ASC
    `;
    return residents;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch residents.');
  }
}

export async function fetchFilteredLedger(query: string, month?: string) {
  try {
    const rows = await sql<LedgerEntryWithResident[]>`
      SELECT
        l.id,
        l.billing_month,
        l.resident_id,
        r.resident_code,
        r.full_name,
        r.room,
        r.billing_type,
        l.days_stayed,
        l.current_month_fee::float,
        l.extra_charges::float,
        (l.current_month_fee + l.extra_charges)::float AS total_payable,
        l.amount_paid::float,
        (l.current_month_fee + l.extra_charges - l.amount_paid)::float AS closing_due,
        l.payment_date::text,
        COALESCE(l.payment_method, 'None') AS payment_method,
        CASE
          WHEN (l.current_month_fee + l.extra_charges - l.amount_paid) <= 0 THEN 'Paid'
          WHEN l.amount_paid > 0 THEN 'Partial'
          ELSE 'Unpaid'
        END AS payment_status
      FROM ledger_entries l
      JOIN residents r ON l.resident_id = r.id
      WHERE
        (${month || ''} = '' OR l.billing_month = ${month || ''})
        AND (
          r.full_name ILIKE ${`%${query}%`} OR
          r.resident_code ILIKE ${`%${query}%`} OR
          r.room ILIKE ${`%${query}%`} OR
          l.billing_month ILIKE ${`%${query}%`} OR
          COALESCE(l.payment_method, '') ILIKE ${`%${query}%`}
        )
      ORDER BY l.billing_month DESC, r.resident_code ASC
    `;
    return rows;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch monthly ledger entries.');
  }
}

export async function fetchActiveResidentsList() {
  return sql<Pick<Resident, 'id' | 'resident_code' | 'full_name' | 'room' | 'billing_type' | 'standard_rate'>[]>`
    SELECT id, resident_code, full_name, room, billing_type, standard_rate::float
    FROM residents
    WHERE status = 'Active'
    ORDER BY resident_code ASC
  `;
}