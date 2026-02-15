import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Find the most recent transaction where money was taken (negative amount)
    // We assume 'id' is auto-incrementing primary key
    const result = await pool.query(
      `SELECT id, money_awarded, unique_id 
       FROM messages 
       WHERE money_awarded < 0 
       ORDER BY id DESC 
       LIMIT 1`
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ attack: null });
    }

    return NextResponse.json({ attack: result.rows[0] });
  } catch (error) {
    console.error('Database Error:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
