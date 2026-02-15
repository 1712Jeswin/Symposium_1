import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await pool.query('SELECT SUM(wallet_balance) as total FROM participants');
    const total = result.rows[0]?.total || 0;
    // Postgres SUM can return string for bigints
    return NextResponse.json({ total: parseInt(String(total), 10) });
  } catch (error) {
    console.error('Stats Error:', error);
    // Return 0 if table doesn't exist yet or other error
    return NextResponse.json({ total: 0 });
  }
}
