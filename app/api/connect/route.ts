import { NextRequest, NextResponse } from 'next/server';
import { getUser, findSignals } from '@/lib/github';
import { ConnectionResult } from '@/lib/types';

// Simple in-memory rate limiter — prevents abuse
const cooldowns = new Map<string, number>();

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  const now = Date.now();

  if (now - (cooldowns.get(ip) ?? 0) < 8000) {
    return NextResponse.json(
      { found: false, error: 'Please wait a moment before searching again.' },
      { status: 429 }
    );
  }
  cooldowns.set(ip, now);

  const body = await req.json().catch(() => ({}));
  const rawA = (body.handleA ?? '').trim().replace('@', '').toLowerCase();
  const rawB = (body.handleB ?? '').trim().replace('@', '').toLowerCase();

  if (!rawA || !rawB) {
    return NextResponse.json(
      { found: false, error: 'Please enter both GitHub usernames.' },
      { status: 400 }
    );
  }
  if (rawA === rawB) {
    return NextResponse.json(
      { found: false, error: 'Enter two different people.' },
      { status: 400 }
    );
  }

  const [userA, userB] = await Promise.all([getUser(rawA), getUser(rawB)]);

  if (!userA) {
    return NextResponse.json(
      { found: false, error: `GitHub user "${rawA}" not found.` },
      { status: 404 }
    );
  }
  if (!userB) {
    return NextResponse.json(
      { found: false, error: `GitHub user "${rawB}" not found.` },
      { status: 404 }
    );
  }

  const signals = await findSignals(rawA, rawB);

  const nameA = userA.name || userA.login;
  const nameB = userB.name || userB.login;

  let summary = '';
  if (signals.length === 0) {
    summary = `${nameA} and ${nameB} haven't crossed paths yet on GitHub — but Lauki's network might reveal the hidden thread.`;
  } else if (signals.length <= 2) {
    summary = `${nameA} and ${nameB} share ${signals.length} signal${signals.length > 1 ? 's' : ''} in common.`;
  } else {
    summary = `${nameA} and ${nameB} are deeply connected — ${signals.length} shared signals found across repos, languages, and interests.`;
  }

  const result: ConnectionResult = {
    found: true,
    userA,
    userB,
    signals,
    summary,
  };

  return NextResponse.json(result);
}