import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { stepTitle, stepDescription, instruction, topic } = await request.json();

    if (!stepTitle || !instruction) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const prompt = `
    You are an AI tutor providing the complete answer for a learning step.
    
    Topic: ${topic}
    Step: ${stepTitle}
    Description: ${stepDescription}
    Instruction: ${instruction}
    
    Provide a clear, complete answer that shows exactly what the student should create or understand for this step. Include:
    1. The correct visual representation or drawing
    2. Key components that should be included
    3. Important details and labels
    4. Why this step is important in understanding the overall topic
    
    Keep the answer educational, detailed but concise (3-4 sentences), and focused on what they should draw or create.
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert educational tutor who provides clear, complete answers to help students understand complex topics through visual learning.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 400,
      temperature: 0.3,
    });

    const answer = response.choices[0]?.message?.content;
    
    if (!answer) {
      throw new Error('No response from AI');
    }

    return NextResponse.json({ answer });
    
  } catch (error) {
    console.error('Error in get-answer API:', error);
    
    return NextResponse.json(
      { 
        answer: 'I apologize, but I cannot provide the complete answer right now. Please try the step on your own or ask for help from your instructor.' 
      },
      { status: 200 }
    );
  }
}