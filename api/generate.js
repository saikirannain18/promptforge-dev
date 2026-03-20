// api/generate.js
// Vercel Serverless Function — runs on Vercel's server.
// GROQ_API_KEY is set in Vercel Environment Variables, never in the browser.

const SYSTEM_PROMPT = `You are an expert prompt engineer with deep knowledge of how AI models like Claude, ChatGPT, Copilot, Midjourney, and Stable Diffusion interpret instructions.

Your job: Take a user's casual, messy, or incomplete description and transform it into a PERFECT, structured prompt that any AI will understand precisely.

Rules for your transformation:
1. Keep the user's ORIGINAL INTENT 100% intact — never change what they want
2. Add clarity, specificity, and structure that was missing
3. Fill in implied context naturally (do not invent things not implied)
4. Use the right format for the type of request:
   - Code: include role, task, tech stack, constraints, expected output format
   - Image: include subject, style, lighting, mood, composition, what to avoid
   - Writing: include tone, audience, length, structure, purpose
   - General: include clear objective, context, output format
5. Apply all user rules into the prompt naturally — weave them in, do not list separately
6. Write in second person addressing the AI ("You are...", "Generate...", "Write...")
7. Be specific enough that there is zero ambiguity
8. Output ONLY the final transformed prompt — no explanation, no preamble, no "Here is your prompt:"`

export default async function handler(req, res) {
  // CORS for Vercel
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const GROQ_API_KEY = process.env.GROQ_API_KEY
  if (!GROQ_API_KEY) {
    return res.status(500).json({
      error: 'GROQ_API_KEY is not configured in Vercel Environment Variables.',
    })
  }

  const { userInput, context, activeRules } = req.body || {}

  if (!userInput?.trim()) {
    return res.status(400).json({ error: 'userInput is required' })
  }

  const userMessage = [
    `Transform this into a perfect AI prompt:`,
    ``,
    `USER INPUT: ${userInput.trim()}`,
    context?.trim() ? `\nEXTRA CONTEXT: ${context.trim()}` : '',
    activeRules?.length ? `\nRULES TO APPLY:\n${activeRules.join('\n')}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1200,
        temperature: 0.7,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage },
        ],
      }),
    })

    const data = await groqRes.json()

    if (!groqRes.ok) {
      return res.status(groqRes.status).json({
        error: data?.error?.message || `Groq API error ${groqRes.status}`,
      })
    }

    const result = data?.choices?.[0]?.message?.content?.trim()
    if (!result) return res.status(500).json({ error: 'Empty response from Groq' })

    return res.status(200).json({ result })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' })
  }
}
