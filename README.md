# Backend - AI Story Platform

## Run
1. `copy .env.example .env`
2. Set `JWT_SECRET` in `.env`
3. Start MongoDB
4. `npm start`

API URL: `http://localhost:5000`

## Cloud AI Without Local Storage (Groq)
If Ollama takes too much disk space, use Groq (cloud API).

1. Create Groq API key: `https://console.groq.com/keys`
2. In `backend/.env` set:
   - `AI_PROVIDER=groq`
   - `GROQ_API_KEY=...`
   - `GROQ_MODEL=llama-3.1-8b-instant`
3. Restart backend

## Free Local AI (Ollama)
Default provider is Ollama (`AI_PROVIDER=ollama`) so you can run without OpenAI billing.

1. Install Ollama: `https://ollama.com/download`
2. Pull a model once:
   - `ollama pull llama3.1:8b`
3. Keep Ollama running (`http://127.0.0.1:11434`)
4. Ensure in `backend/.env`:
   - `AI_PROVIDER=ollama`
   - `OLLAMA_MODEL=llama3.1:8b`

## Optional OpenAI Provider
If you want OpenAI instead:

1. Set in `backend/.env`:
   - `AI_PROVIDER=openai`
   - `OPENAI_API_KEY=...`
   - `OPENAI_MODEL=gpt-4o-mini`
2. Restart backend

## API
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/stories/generate`
- `GET /api/stories`
- `GET /api/stories/:id`
- `DELETE /api/stories/:id`
- `GET /api/health`
