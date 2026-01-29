/**
 * 🤖 AI Service
 * 
 * Groq API integration (Fast LLM inference)
 * - Text analysis
 * - Hook generation
 * - Content summarization
 * - Hashtag suggestions
 */

const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Helper to clean JSON from markdown code blocks
 */
const cleanJsonResponse = (content) => {
  let cleaned = content.trim();
  
  // Remove ```json or ``` markers
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  
  return cleaned.trim();
};

/**
 * Parse text and extract structured content for carousel
 */
const parseTextForCarousel = async (text) => {
  try {
    const prompt = `
Analyze the following LinkedIn post and extract structured content for a carousel presentation.

POST:
${text}

Return a JSON object with this exact structure:
{
  "title": "Catchy title for the carousel (max 10 words)",
  "hook": "Attention-grabbing first slide text (max 20 words)",
  "mainPoints": [
    {
      "title": "Point title (3-5 words)",
      "content": "Brief explanation (max 20 words)",
      "bulletPoints": ["point 1", "point 2", "point 3"]
    }
  ],
  "summary": "Key takeaway (max 15 words)",
  "cta": "Call to action text",
  "hashtags": ["relevant", "hashtags"],
  "category": "tech|business|personal|education|creative"
}

Extract 2-5 main points depending on content length.
`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a LinkedIn content expert. Extract and structure content for carousel presentations. Always respond with valid JSON only, no markdown code blocks.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    // Clean the response - remove markdown code blocks if present
    let content = response.choices[0].message.content.trim();
    
    // Remove ```json and ``` markers if present
    if (content.startsWith('```json')) {
      content = content.slice(7);
    } else if (content.startsWith('```')) {
      content = content.slice(3);
    }
    if (content.endsWith('```')) {
      content = content.slice(0, -3);
    }
    content = content.trim();

    const result = JSON.parse(content);
    return result;

  } catch (error) {
    console.error('AI parsing error:', error);
    // Return fallback structure if AI fails
    return fallbackParse(text);
  }
};

/**
 * Generate catchy hook/title
 */
const generateHook = async (text, style = 'professional') => {
  try {
    const stylePrompts = {
      professional: 'professional and authoritative',
      casual: 'friendly and conversational',
      witty: 'clever and humorous',
      inspirational: 'motivational and uplifting'
    };

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `Generate a ${stylePrompts[style]} hook/title for a LinkedIn carousel. Make it attention-grabbing and scroll-stopping.`
        },
        {
          role: 'user',
          content: `Generate 3 different hook options for this content:\n\n${text}\n\nReturn as JSON: {"hooks": ["hook1", "hook2", "hook3"]}`
        }
      ],
      temperature: 0.8,
      max_tokens: 200
    });

    const result = JSON.parse(response.choices[0].message.content);
    return result.hooks;

  } catch (error) {
    console.error('Hook generation error:', error);
    return ['Check this out!', 'You need to know this', 'Here\'s what I learned'];
  }
};

/**
 * Suggest hashtags
 */
const suggestHashtags = async (text, category) => {
  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'Generate relevant LinkedIn hashtags. Return popular, searchable hashtags.'
        },
        {
          role: 'user',
          content: `Suggest 10 relevant hashtags for this ${category} content:\n\n${text}\n\nReturn as JSON: {"hashtags": ["hashtag1", "hashtag2"]}`
        }
      ],
      temperature: 0.5,
      max_tokens: 150
    });

    const result = JSON.parse(response.choices[0].message.content);
    return result.hashtags;

  } catch (error) {
    console.error('Hashtag generation error:', error);
    return ['linkedin', 'content', 'growth'];
  }
};

/**
 * Improve/rewrite text
 */
const improveText = async (text, instruction) => {
  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a professional content editor. Improve the text while maintaining the original meaning.'
        },
        {
          role: 'user',
          content: `${instruction}\n\nOriginal text:\n${text}\n\nReturn the improved text only.`
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    return response.choices[0].message.content;

  } catch (error) {
    console.error('Text improvement error:', error);
    return text;
  }
};

/**
 * Fallback parser when AI is unavailable
 */
const fallbackParse = (text) => {
  // Simple regex-based parsing
  const lines = text.split('\n').filter(line => line.trim());
  const title = lines[0]?.slice(0, 50) || 'My Carousel';
  
  // Find bullet points or numbered items
  const points = lines.filter(line => 
    line.match(/^[\d\.\-\*✅✓]/) || line.length < 100
  ).slice(1, 5);

  return {
    title,
    hook: title,
    mainPoints: points.map((point, i) => ({
      title: `Point ${i + 1}`,
      content: point.replace(/^[\d\.\-\*✅✓]\s*/, ''),
      bulletPoints: []
    })),
    summary: 'Key takeaways from this post',
    cta: 'Follow for more!',
    hashtags: ['linkedin', 'carousel'],
    category: 'personal'
  };
};

module.exports = {
  parseTextForCarousel,
  generateHook,
  suggestHashtags,
  improveText
};
