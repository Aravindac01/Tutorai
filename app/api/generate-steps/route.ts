import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { GenerateStepsRequest, TutorChallenge } from '@/types';
import { generateId } from '@/lib/utils';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body: GenerateStepsRequest = await request.json();
    const { topic, difficulty = 'beginner', stepCount = 5 } = body;

    if (!topic) {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }

    const prompt = `
    Create a visual learning challenge for the topic: "${topic}"
    
    Difficulty level: ${difficulty}
    Number of steps: ${stepCount}
    
    This is for a Visual AI Tutor where students will either:
    1. Draw components on a digital canvas
    2. Create physical models and upload photos
    
    For each step, provide:
    - title: A clear, engaging step title (max 50 characters)
    - description: Brief explanation of what they'll learn (max 100 characters)
    - instruction: Detailed instructions for what to create/draw (max 200 characters)
    - hint: A helpful hint or tip (max 150 characters)
    - validationPrompt: Specific criteria for AI to validate their work (max 200 characters)
    - expectedElements: Array of 2-3 key visual elements to look for

    Make it educational, engaging, and progressively build understanding.
    Focus on visual/spatial learning and hands-on creation.
    
    Respond in JSON format:
    {
      "title": "string",
      "description": "string", 
      "estimatedTime": number_in_minutes,
      "steps": [
        {
          "title": "string",
          "description": "string",
          "instruction": "string", 
          "hint": "string",
          "validationPrompt": "string",
          "expectedElements": ["string", "string", "string"]
        }
      ]
    }
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert educational content creator specializing in visual and hands-on learning experiences.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    const aiResponse = response.choices[0]?.message?.content;
    if (!aiResponse) {
      throw new Error('No response from AI');
    }

    // Parse the AI response
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(aiResponse);
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      // Fallback challenge
      parsedResponse = {
        title: `Visual Guide to ${topic}`,
        description: `Learn about ${topic} through hands-on visual creation`,
        estimatedTime: 20,
        steps: [
          {
            title: "Getting Started",
            description: "Introduction and basic concepts",
            instruction: `Draw or create a basic representation of ${topic}`,
            hint: "Start simple and focus on the main components",
            validationPrompt: `Check if the image shows basic understanding of ${topic}`,
            expectedElements: ["clear structure", "basic components", "logical layout"],
          },
        ],
      };
    }

    // Create the full challenge object
    const challenge: TutorChallenge = {
      id: generateId(),
      topic,
      title: parsedResponse.title || `Visual Guide to ${topic}`,
      description: parsedResponse.description || `Learn about ${topic} through visual creation`,
      difficulty,
      estimatedTime: parsedResponse.estimatedTime || 20,
      steps: (parsedResponse.steps || []).map((step: any, index: number) => ({
        id: generateId(),
        title: step.title || `Step ${index + 1}`,
        description: step.description || '',
        instruction: step.instruction || '',
        hint: step.hint || 'Take your time and be creative!',
        validationPrompt: step.validationPrompt || `Validate the student's work for step ${index + 1}`,
        expectedElements: step.expectedElements || ['creativity', 'effort', 'understanding'],
        order: index,
      })),
    };

    return NextResponse.json(challenge);
  } catch (error) {
    console.error('Error in generate-steps API:', error);
    
    // Return a simple fallback challenge
    const { topic, difficulty } = await request.json().catch(() => ({ topic: 'General Learning', difficulty: 'beginner' }));
    const fallbackChallenge: TutorChallenge = {
      id: generateId(),
      topic: topic || 'General Learning',
      title: `Visual Guide to ${topic || 'Learning'}`,
      description: 'A hands-on visual learning experience',
      difficulty: difficulty || 'beginner',
      estimatedTime: 15,
      steps: [
        {
          id: generateId(),
          title: 'Explore and Create',
          description: 'Start your visual learning journey',
          instruction: `Create a visual representation of your understanding of ${topic || 'the topic'}`,
          hint: 'Be creative and include the main concepts you know',
          validationPrompt: 'Check if the student demonstrates basic understanding through their visual creation',
          expectedElements: ['creativity', 'basic understanding', 'effort'],
          order: 0,
        },
      ],
    };

    return NextResponse.json(fallbackChallenge, { status: 200 });
  }
}