// api/projects/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'edge';

// GET - Fetch projects for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const role = searchParams.get('role');

    if (!userId || !role) {
      return NextResponse.json(
        { error: 'userId and role are required' },
        { status: 400 }
      );
    }

    const projects = await db.getProjectsByUser(parseInt(userId), role);

    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Get projects error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create a new project
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { builderId, clientEmail, title, description, stages } = body;

    if (!builderId || !clientEmail || !title || !stages || stages.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Find or create client
    let client = await db.getUserByEmail(clientEmail);
    
    if (!client) {
      return NextResponse.json(
        { error: 'Client not found. Client must register first.' },
        { status: 404 }
      );
    }

    // Calculate total amount
    const totalAmount = stages.reduce((sum: number, stage: any) => sum + parseFloat(stage.amount), 0);

    // Create contract text
    const contractText = `
PROJECT AGREEMENT

This agreement is made between the Builder and the Client for the following project:

PROJECT DETAILS:
Title: ${title}
Description: ${description}
Total Amount: $${totalAmount.toFixed(2)}

PAYMENT SCHEDULE:
${stages.map((s: any, i: number) => `${i + 1}. ${s.name}: $${s.amount}`).join('\n')}

TERMS AND CONDITIONS:
1. Payment will be held in escrow and released upon completion and approval of each stage
2. Builder must provide photographic evidence of completed work
3. Client has 7 days to review and approve each stage
4. Disputes will be resolved by an independent adjudicator
5. The party found at fault in a dispute pays the adjudicator's fee

This contract is subject to the full terms and conditions of Build-in-Trust platform.
    `.trim();

    // Create project
    const project = await db.createProject({
      builderId: parseInt(builderId),
      clientId: client.id,
      title,
      description,
      totalAmount,
      contractText
    });

    // Create stages
    for (let i = 0; i < stages.length; i++) {
      const stage = stages[i];
      await db.createStage({
        projectId: project.id,
        name: stage.name,
        description: stage.description || '',
        amount: parseFloat(stage.amount),
        order: i + 1
      });

      // Create payment entry
      await db.createPayment(project.id, parseFloat(stage.amount));
    }

    // Log activity
    await db.logActivity(parseInt(builderId), project.id, 'project_created', { title, totalAmount });

    return NextResponse.json({
      success: true,
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}