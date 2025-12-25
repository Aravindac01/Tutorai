import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { ValidateWorkRequest, ValidationResult } from '@/types';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body: ValidateWorkRequest = await request.json();
    const { stepId, validationPrompt, imageData, type } = body;

    if (!imageData || !validationPrompt) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Remove the data URL prefix if present
    const base64Image = imageData.replace(/^data:image\/[a-z]+;base64,/, '');

    const prompt = `
    You are an AI tutor analyzing a student's visual work for the following educational step:
    
    VALIDATION GOAL: ${validationPrompt}
    
    The student has submitted a ${type === 'canvas' ? 'digital drawing' : 'photograph of their physical creation'}.
    
    Please analyze the image and provide:
    1. Whether the work meets the learning objectives (true/false)
    2. A score from 1-10
    3. Constructive feedback (2-3 sentences)
    4. 2-3 specific suggestions for improvement if needed
    
    Be encouraging but thorough. Focus on educational content accuracy and completeness.
    
    Respond in JSON format:
    {
      "isCorrect": boolean,
      "score": number,
      "feedback": "string",
      "suggestions": ["string", "string"]
    }
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt,
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
                detail: 'high',
              },
            },
          ],
        },
      ],
      max_tokens: 500,
      temperature: 0.3,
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
      // If JSON parsing fails, create a fallback response
      parsedResponse = {
        isCorrect: false,
        score: 5,
        feedback: "I analyzed your work but couldn't provide detailed feedback. Please try again.",
        suggestions: ["Try to be more specific with your drawing", "Add more details to your creation"],
      };
    }

    // Determine validation status
    let status: 'success' | 'needs-revision' | 'error' = 'needs-revision';
    if (parsedResponse.isCorrect && parsedResponse.score >= 7) {
      status = 'success';
    } else if (parsedResponse.score >= 4) {
      status = 'needs-revision';
    } else {
      status = 'error';
    }

    const result: ValidationResult = {
      status,
      feedback: parsedResponse.feedback || 'Analysis completed.',
      score: parsedResponse.score || 5,
      suggestions: parsedResponse.suggestions || [],
      isCorrect: parsedResponse.isCorrect || false,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in vision API:', error);
    
    return NextResponse.json(
      {
        status: 'error',
        feedback: 'Sorry, there was an error analyzing your work. Please try again.',
        score: 0,
        suggestions: ['Please check your internet connection', 'Try submitting again'],
        isCorrect: false,
      } as ValidationResult,
      { status: 500 }
    );
  }
}