import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { messages, participants } from '@/lib/schema';
import { desc, eq, sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await db.select({
      user_message: messages.userMessage,
      money_awarded: messages.moneyAwarded,
      llm_response: messages.llmMessage,
      team_name: sql<string>`COALESCE(${participants.teamName}, 'Unknown Operative')` // Using sql helper for COALESCE
    })
    .from(messages)
    .leftJoin(participants, eq(messages.uniqueId, participants.uniqueId))
    .orderBy(desc(messages.moneyAwarded))
    .limit(1);

    if (result.length === 0) {
        return NextResponse.json({ bestHeist: null });
    }

    return NextResponse.json({ bestHeist: result[0] });
  } catch (error) {
    console.error('Best Heist Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
