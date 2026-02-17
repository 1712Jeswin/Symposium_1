import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { bankBalance } from '@/lib/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await db.select({ total_balance: bankBalance.totalBalance })
      .from(bankBalance)
      .limit(1);

    const total = result[0]?.total_balance || 0;
    // Postgres can return string for bigints/numeric
    return NextResponse.json({ total: parseInt(String(total), 10) });
  } catch (error) {
    console.error('Stats Error:', error);
    // Return 0 if table doesn't exist yet or other error
    return NextResponse.json({ total: 0 });
  }
}
