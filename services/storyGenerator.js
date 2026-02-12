const fetch = global.fetch;

function parseModelOutput(raw) {
  const text = (raw || "").trim();

  const titleMatch = text.match(/TITLE\s*:\s*(.+)/i);
  const storyMatch = text.match(/STORY\s*:\s*([\s\S]+)/i);

  const title = titleMatch ? titleMatch[1].trim() : "Untitled Story";
  const content = storyMatch ? storyMatch[1].trim() : text;

  return { title, content };
}

function buildPrompt({ prompt, genre, tone, targetWordCount }) {
  return [
    "You are a creative fiction writer. Generate engaging, coherent stories.",
    "",
    `Prompt: ${prompt}`,
    `Genre: ${genre || "general"}`,
    `Tone: ${tone || "neutral"}`,
    `Target words: ${targetWordCount || 500}`,
    "",
    "Output format exactly:",
    "TITLE: <title>",
    "STORY: <full story text>"
  ].join("\n");
}

async function generateWithOpenAI({ prompt, genre, tone, targetWordCount }) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set. Add it to your environment.");
  }

  const systemInstruction = "You are a creative fiction writer. Generate engaging, coherent stories.";
  const userInstruction = [
    `Prompt: ${prompt}`,
    `Genre: ${genre || "general"}`,
    `Tone: ${tone || "neutral"}`,
    `Target words: ${targetWordCount || 500}`,
    "Output format exactly:",
    "TITLE: <title>",
    "STORY: <full story text>"
  ].join("\n");

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.9,
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: userInstruction }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const raw = data?.choices?.[0]?.message?.content;

  if (!raw) {
    throw new Error("OpenAI response did not include story content.");
  }

  return parseModelOutput(raw);
}

async function generateWithGroq({ prompt, genre, tone, targetWordCount }) {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set. Add it to your environment.");
  }

  const systemInstruction = "You are a creative fiction writer. Generate engaging, coherent stories.";
  const userInstruction = [
    `Prompt: ${prompt}`,
    `Genre: ${genre || "general"}`,
    `Tone: ${tone || "neutral"}`,
    `Target words: ${targetWordCount || 500}`,
    "Output format exactly:",
    "TITLE: <title>",
    "STORY: <full story text>"
  ].join("\n");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.9,
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: userInstruction }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const raw = data?.choices?.[0]?.message?.content;

  if (!raw) {
    throw new Error("Groq response did not include story content.");
  }

  return parseModelOutput(raw);
}

async function generateWithOllama({ prompt, genre, tone, targetWordCount }) {
  const ollamaUrl = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
  const model = process.env.OLLAMA_MODEL || "llama3.1:8b";
  const fullPrompt = buildPrompt({ prompt, genre, tone, targetWordCount });

  let response;
  try {
    response = await fetch(`${ollamaUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature: 0.9
        }
      })
    });
  } catch (err) {
    throw new Error(
      `Cannot connect to Ollama at ${ollamaUrl}. Start Ollama and run: ollama pull ${model}`
    );
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ollama API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const raw = data?.response;

  if (!raw) {
    throw new Error("Ollama response did not include story content.");
  }

  return parseModelOutput(raw);
}

async function generateStory({ prompt, genre, tone, targetWordCount }) {
  const provider = (process.env.AI_PROVIDER || "ollama").toLowerCase();

  if (provider === "openai") {
    return generateWithOpenAI({ prompt, genre, tone, targetWordCount });
  }

  if (provider === "groq") {
    return generateWithGroq({ prompt, genre, tone, targetWordCount });
  }

  if (provider === "ollama") {
    return generateWithOllama({ prompt, genre, tone, targetWordCount });
  }

  throw new Error("Invalid AI_PROVIDER. Use 'ollama', 'groq', or 'openai'.");
}

module.exports = { generateStory };
