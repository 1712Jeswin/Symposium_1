import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { participants } from '@/lib/schema';
import { desc } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await db.select({
      team_name: participants.teamName,
      wallet_balance: participants.walletBalance,
      unique_id: participants.uniqueId
    })
    .from(participants)
    .orderBy(desc(participants.walletBalance))
    .limit(10);
    
    return NextResponse.json({ leaderboard: result });
  } catch (error) {
    console.error('Leaderboard Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
