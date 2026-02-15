import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT m.user_message, m.money_awarded, m.llm_message as llm_response, COALESCE(p.team_name, 'Unknown Operative') as team_name
      FROM messages m
      LEFT JOIN participants p ON m.unique_id = p.unique_id
      ORDER BY m.money_awarded DESC 
      LIMIT 1
    `);
    
    if (result.rows.length === 0) {
        return NextResponse.json({ bestHeist: null });
    }

    return NextResponse.json({ bestHeist: result.rows[0] });
  } catch (error) {
    console.error('Best Heist Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
