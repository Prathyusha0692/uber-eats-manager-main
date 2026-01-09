import { NextResponse } from 'next/server';
import { requestLogger } from '@/lib/request-logger';

export async function GET() {
    const logs = requestLogger.getLogs();
    return NextResponse.json(logs);
}
