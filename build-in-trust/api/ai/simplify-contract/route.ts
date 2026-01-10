// api/ai/simplify-contract.ts
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { db } from '@/lib/db';

export const runtime = 'edge';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(request: NextRequest) {
  try {
    const { contractText, projectId } = await request.json();

    if (!contractText || !projectId) {
      return NextResponse.json(
        { error: 'contractText and projectId are required' },
        { status: 400 }
      );
    }

    // Call Claude API to simplify the contract
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{
        role: 'user',
        content: `You are a legal document simplification expert. Please simplify this construction contract into plain, easy-to-understand language that a non-lawyer can comprehend. 

Key requirements:
1. Maintain all critical legal terms and obligations
2. Use simple, clear language
3. Organize information with clear headings
4. Highlight key dates, amounts, and responsibilities
5. Make it scannable and easy to read
6. Keep it professional but accessible

Original Contract:
${contractText}

Provide a simplified version that both builder and client can easily understand.`
      }]
    });

    const simplifiedContract = message.content[0].type === 'text' ? message.content[0].text : contractText;

    // Save simplified contract to database
    await db.updateSimplifiedContract(parseInt(projectId), simplifiedContract);

    return NextResponse.json({
      success: true,
      simplifiedContract
    });
  } catch (error) {
    console.error('Contract simplification error:', error);
    return NextResponse.json(
      { error: 'Failed to simplify contract' },
      { status: 500 }
    );
  }
}