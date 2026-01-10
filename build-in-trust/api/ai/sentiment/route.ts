// api/ai/sentiment.ts
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { db } from '@/lib/db';

export const runtime = 'edge';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(request: NextRequest) {
  try {
    const { feedbackText, projectId, userId, stageId } = await request.json();

    if (!feedbackText || !projectId || !userId) {
      return NextResponse.json(
        { error: 'feedbackText, projectId, and userId are required' },
        { status: 400 }
      );
    }

    // Call Claude API for sentiment analysis
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      messages: [{
        role: 'user',
        content: `Analyze the sentiment of this customer feedback about a construction project. Provide:
1. Overall sentiment (positive, negative, or neutral)
2. Confidence score (0-1)
3. A brief summary of the main concerns or satisfaction points
4. Any red flags that need immediate attention

Feedback: "${feedbackText}"

Respond in JSON format:
{
  "sentiment": "positive|negative|neutral",
  "confidence": 0.85,
  "summary": "Brief summary here",
  "redFlags": ["flag1", "flag2"] or [],
  "recommendations": "What the builder should do"
}`
      }]
    });

    // Parse the response
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    
    // Extract JSON from the response (Claude might wrap it in markdown)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : {
      sentiment: 'neutral',
      confidence: 0.5,
      summary: 'Unable to analyze sentiment',
      redFlags: [],
      recommendations: 'Please review manually'
    };

    // Save feedback to database
    await db.createFeedback({
      projectId: parseInt(projectId),
      userId: parseInt(userId),
      stageId: stageId ? parseInt(stageId) : undefined,
      feedbackText,
      sentiment: analysis.sentiment,
      sentimentScore: analysis.confidence,
      aiAnalysis: JSON.stringify(analysis)
    });

    // Log activity
    await db.logActivity(parseInt(userId), parseInt(projectId), 'feedback_submitted', {
      sentiment: analysis.sentiment,
      hasRedFlags: analysis.redFlags.length > 0
    });

    return NextResponse.json({
      success: true,
      analysis
    });
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze sentiment' },
      { status: 500 }
    );
  }
}