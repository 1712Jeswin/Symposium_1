import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT team_name, wallet_balance, unique_id 
      FROM participants 
      ORDER BY wallet_balance DESC 
      LIMIT 10
    `);
    
    return NextResponse.json({ leaderboard: result.rows });
  } catch (error) {
    console.error('Leaderboard Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
