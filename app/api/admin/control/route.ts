import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';

// Helper to ensure table exists
async function ensureTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_control (
      id SERIAL PRIMARY KEY,
      allow_signin BOOLEAN DEFAULT FALSE
    );
  `);
  // Ensure at least one row exists
  const check = await pool.query('SELECT * FROM admin_control LIMIT 1');
  if (check.rows.length === 0) {
    await pool.query('INSERT INTO admin_control (allow_signin) VALUES (FALSE)');
  }
}

export async function GET() {
  try {
    await ensureTable();
    const result = await pool.query('SELECT allow_signin FROM admin_control LIMIT 1');
    return NextResponse.json({ allow_signin: result.rows[0]?.allow_signin ?? false });
  } catch (error) {
    console.error('Admin Control Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureTable();
    const { allow_signin } = await req.json();

    if (typeof allow_signin !== 'boolean') {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    }

    // Update the single row
    const result = await pool.query(
      'UPDATE admin_control SET allow_signin = $1 RETURNING allow_signin',
      [allow_signin]
    );

    return NextResponse.json({ allow_signin: result.rows[0].allow_signin });
  } catch (error) {
    console.error('Admin Control Update Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
