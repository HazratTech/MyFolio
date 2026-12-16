import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import dbConnect from '@/lib/db';
import {
    generateAndSavePartnerPitch,
    PartnerPitchAngle,
    PartnerPitchModel,
} from '@/lib/partner-pitch';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    await dbConnect();
    try {
        const { id } = await params;
        const body = await request.json().catch(() => ({}));
        const angle = (body.angle || 'white-label') as PartnerPitchAngle;
        const model = (body.model || 'gpt-4o') as PartnerPitchModel;
        const forceRescan = Boolean(body.forceRescan);

        const result = await generateAndSavePartnerPitch(id, {
            angle,
            model,
            forceRescan,
        });

        return NextResponse.json({
            success: true,
            pitch: result.pitch,
            websiteContext: result.websiteContext,
            email: result.email,
            websiteUrl: result.websiteUrl,
            description: result.description,
        });
    } catch (error: any) {
        const status = error.message === 'Partner not found' ? 404 : 500;
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to generate pitch' },
            { status }
        );
    }
}
