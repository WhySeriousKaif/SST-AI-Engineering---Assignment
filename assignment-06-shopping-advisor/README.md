# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

Express + LangChain agent combining internal store catalog tools (with Zod validation) and external Tavily web search.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your keys:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `TAVILY_API_KEY`.

## Run

- Test deterministic service functions:
  ```bash
  npm run test:service
  ```
- Start the API server (default port `8087`):
  ```bash
  npm start
  ```

## Endpoint

`POST /shopping/chat`

Request:
```json
{
  "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
}
```

Response (`200`):
```json
{
  "response": "..."
}
```
