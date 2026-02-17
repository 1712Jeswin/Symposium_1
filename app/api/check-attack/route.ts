import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { messages } from '@/lib/schema';
import { desc, lt } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Find the most recent transaction where money was taken (negative amount)
    const result = await db.select({
      id: messages.id,
      money_awarded: messages.moneyAwarded,
      unique_id: messages.uniqueId
    })
    .from(messages)
    .where(lt(messages.moneyAwarded, "0"))
    .orderBy(desc(messages.id))
    .limit(1);

    if (result.length === 0) {
      return NextResponse.json({ attack: null });
    }

    return NextResponse.json({ attack: result[0] });
  } catch (error) {
    console.error('Database Error:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
