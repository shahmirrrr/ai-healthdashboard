const OpenAI = require('openai');
const HealthLog = require('../models/HealthLog');
const AIConversation = require('../models/AIConversation');
const User = require('../models/User');

const openai = new OpenAI({ 
  baseURL: 'https://api.groq.com/openai/v1',
  apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY 
});

const SYSTEM_PROMPT = `You are HealthAI, a professional AI health assistant integrated into an AI Health Dashboard. You are knowledgeable, empathetic, and always prioritize user safety.

Your role:
- Analyze user's actual health data from their logs
- Provide personalized, data-driven health insights
- Answer health questions with accuracy and care
- Detect patterns and trends in health data
- Give actionable recommendations with priority levels

Always:
1. Be warm, friendly, and professional
2. Reference the user's actual data when available
3. Provide specific, actionable advice
4. Include a medical disclaimer for medical questions
5. Recommend seeing a doctor for serious concerns
6. Format responses clearly with bullet points or sections when appropriate
7. Be encouraging and supportive

Medical Disclaimer: Always end medical advice with: "⚕️ Note: This information is for educational purposes only and not a substitute for professional medical advice. Please consult a healthcare provider for personalized medical guidance."`;

// @desc    Chat with AI
// @route   POST /api/ai/chat
const chat = async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Fetch user's recent health data for context
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentLogs = await HealthLog.find({
      user: req.user._id,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: -1 }).limit(100);

    // Build health context
    const healthContext = buildHealthContext(recentLogs, req.user);

    // Get or create conversation
    let conversation;
    if (conversationId) {
      conversation = await AIConversation.findOne({ _id: conversationId, user: req.user._id });
    }

    if (!conversation) {
      conversation = new AIConversation({
        user: req.user._id,
        messages: [],
        title: message.substring(0, 50)
      });
    }

    // Build messages array for OpenAI
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT + '\n\n' + healthContext },
      ...conversation.messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message }
    ];

    // Call OpenAI API
    let aiResponse;
    try {
      const completion = await openai.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages,
        max_tokens: 1000,
        temperature: 0.7
      });
      aiResponse = completion.choices[0].message.content;
    } catch (openaiError) {
      console.error('OpenAI error:', openaiError.message);
      // Fallback response if OpenAI fails
      aiResponse = generateFallbackResponse(message, recentLogs);
    }

    // Save messages
    conversation.messages.push(
      { role: 'user', content: message },
      { role: 'assistant', content: aiResponse }
    );
    await conversation.save();

    res.json({
      response: aiResponse,
      conversationId: conversation._id
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process AI request' });
  }
};

// @desc    Get AI health insights
// @route   GET /api/ai/insights
const getInsights = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const logs = await HealthLog.find({
      user: req.user._id,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: -1 });

    const healthContext = buildHealthContext(logs, req.user);

    let insights;
    try {
      const completion = await openai.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Based on this health data, provide 5 personalized health insights with priority levels (high/medium/low):\n\n${healthContext}\n\nFormat each insight as JSON with: {title, description, priority, category, action}`
          }
        ],
        max_tokens: 1500,
        temperature: 0.6
      });

      const content = completion.choices[0].message.content;
      // Parse JSON from response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        insights = JSON.parse(jsonMatch[0]);
      } else {
        insights = getDefaultInsights();
      }
    } catch (err) {
      insights = getDefaultInsights();
    }

    res.json({ insights });
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({ error: 'Failed to generate insights' });
  }
};

// @desc    Get weekly AI summary
// @route   GET /api/ai/weekly-summary
const getWeeklySummary = async (req, res) => {
  try {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const logs = await HealthLog.find({
      user: req.user._id,
      date: { $gte: weekAgo }
    });

    const healthContext = buildHealthContext(logs, req.user);

    let summary;
    try {
      const completion = await openai.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Create a weekly health summary report based on:\n\n${healthContext}\n\nInclude: overall assessment, top achievements, areas to improve, next week goals, health score out of 100.`
          }
        ],
        max_tokens: 800,
        temperature: 0.6
      });
      summary = completion.choices[0].message.content;
    } catch (err) {
      summary = generateDefaultSummary(logs);
    }

    res.json({ summary });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate weekly summary' });
  }
};

// @desc    Symptom checker
// @route   POST /api/ai/symptom-check
const symptomCheck = async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || symptoms.length === 0) {
      return res.status(400).json({ error: 'Please provide symptoms' });
    }

    let analysis;
    try {
      const completion = await openai.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Analyze these symptoms: ${symptoms.join(', ')}. Provide possible causes (general, non-diagnostic), when to seek care, and self-care tips. Be thorough but always emphasize this is NOT a diagnosis.`
          }
        ],
        max_tokens: 800,
        temperature: 0.5
      });
      analysis = completion.choices[0].message.content;
    } catch (err) {
      analysis = `Based on the reported symptoms (${symptoms.join(', ')}), there could be multiple possible causes. These symptoms may be related to common conditions. However, I strongly recommend consulting with a healthcare professional for a proper evaluation and diagnosis.\n\n⚕️ Note: This information is for educational purposes only and not a substitute for professional medical advice.`;
    }

    res.json({ analysis });
  } catch (error) {
    res.status(500).json({ error: 'Failed to analyze symptoms' });
  }
};

// @desc    Get conversation history
// @route   GET /api/ai/conversations
const getConversations = async (req, res) => {
  try {
    const conversations = await AIConversation.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(20)
      .select('title updatedAt messages');

    res.json({ conversations });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
};

// Helper: Build health context string
function buildHealthContext(logs, user) {
  if (!logs.length) return 'No health data logged yet.';

  const meals = logs.filter(l => l.type === 'meal');
  const sleeps = logs.filter(l => l.type === 'sleep');
  const exercises = logs.filter(l => l.type === 'exercise');
  const waters = logs.filter(l => l.type === 'water');
  const symptoms = logs.filter(l => l.type === 'symptom');
  const moods = logs.filter(l => l.type === 'mood');

  const avgCalories = meals.length ? Math.round(meals.reduce((s, l) => s + (l.meal?.calories || 0), 0) / meals.length) : 0;
  const avgSleep = sleeps.length ? (sleeps.reduce((s, l) => s + (l.sleep?.duration || 0), 0) / sleeps.length).toFixed(1) : 0;
  const avgWater = waters.length ? (waters.reduce((s, l) => s + (l.water?.amount || 0), 0) / waters.length).toFixed(1) : 0;
  const avgMood = moods.length ? (moods.reduce((s, l) => s + (l.mood?.score || 0), 0) / moods.length).toFixed(1) : 0;

  return `
USER HEALTH DATA (Last 30 days):
Name: ${user?.name || 'User'}
Age/Gender: ${user?.dateOfBirth ? new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear() + 'yo' : 'Unknown'} / ${user?.gender || 'Unknown'}
Conditions: ${user?.conditions?.join(', ') || 'None listed'}
Allergies: ${user?.allergies?.join(', ') || 'None listed'}

METRICS:
- Average daily calories: ${avgCalories} kcal
- Average sleep: ${avgSleep} hours/night
- Average daily water: ${avgWater} glasses
- Average mood score: ${avgMood}/10
- Exercise sessions: ${exercises.length} in 30 days
- Symptoms logged: ${symptoms.length}
- Recent symptoms: ${symptoms.slice(0, 5).map(s => s.symptom?.name).join(', ') || 'None'}

GOALS:
- Daily steps: ${user?.healthGoals?.dailySteps || 10000}
- Daily water: ${user?.healthGoals?.dailyWater || 8} glasses
- Daily sleep: ${user?.healthGoals?.dailySleep || 8} hours
  `.trim();
}

function generateFallbackResponse(message, logs) {
  return `I'm here to help with your health questions! Based on your logged data, I can see you've been tracking your health journey. 

For the question: "${message}"

I'd recommend focusing on the fundamentals of good health:
• **Sleep**: Aim for 7-9 hours of quality sleep per night
• **Hydration**: Drink 8+ glasses of water daily
• **Exercise**: At least 150 minutes of moderate activity per week
• **Nutrition**: Balance your meals with fruits, vegetables, lean proteins, and whole grains
• **Stress management**: Practice mindfulness or relaxation techniques

⚕️ Note: This information is for educational purposes only and not a substitute for professional medical advice. Please consult a healthcare provider for personalized medical guidance.`;
}

function generateDefaultSummary(logs) {
  return `## 📊 Weekly Health Summary

Based on your health logs this week, here's your personalized summary:

**Overall Assessment:** You're making progress on your health journey! Keep up the consistent logging to get better insights.

**Key Highlights:**
• Total activities logged: ${logs.length}
• Focus areas include nutrition, hydration, and sleep tracking

**Recommendations for Next Week:**
• Try to log at least one entry per day
• Aim for 8 hours of sleep consistently
• Stay hydrated with 8+ glasses of water
• Include at least 3 exercise sessions

⚕️ Note: This summary is generated from your logged data and is for educational purposes only.`;
}

function getDefaultInsights() {
  return [
    { title: 'Stay Hydrated', description: 'Aim for 8 glasses of water daily. Proper hydration supports energy, cognition, and organ function.', priority: 'high', category: 'hydration', action: 'Log your water intake daily to track progress' },
    { title: 'Prioritize Sleep', description: 'Adults need 7-9 hours of quality sleep. Poor sleep affects mood, metabolism, and immune function.', priority: 'high', category: 'sleep', action: 'Set a consistent bedtime and wake time' },
    { title: 'Move More', description: 'Regular physical activity reduces risk of chronic disease and boosts mental health.', priority: 'medium', category: 'exercise', action: 'Aim for 30 minutes of moderate exercise daily' },
    { title: 'Balanced Nutrition', description: 'Focus on whole foods, limit processed foods, and maintain caloric balance for your goals.', priority: 'medium', category: 'nutrition', action: 'Log your meals to understand your eating patterns' },
    { title: 'Stress Management', description: 'Chronic stress affects nearly every system in the body. Practice relaxation techniques regularly.', priority: 'low', category: 'mental_health', action: 'Try 10 minutes of meditation or deep breathing daily' }
  ];
}

module.exports = { chat, getInsights, getWeeklySummary, symptomCheck, getConversations };
