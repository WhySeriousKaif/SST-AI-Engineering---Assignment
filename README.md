# Week 1 — AI Engineering Assignment Solutions

Backend Express applications implementing all six Week 1 assignments using the Gemini SDK, LangChain, Tavily Search, and Zod-validated custom tools.

## Assignments

| # | Folder | Endpoint | Default Port | Core Concept |
| --- | --- | --- | --- | --- |
| 01 | `assignment-01-customer-support` | `POST /support/reply` | `8082` | Gemini SDK (`@google/genai`) |
| 02 | `assignment-02-interview-evaluator` | `POST /interview/evaluate` | `8083` | LangChain (`ChatGoogle`) |
| 03 | `assignment-03-career-research` | `POST /career/analyze` | `8084` | LangChain Agent + Tavily Search |
| 04 | `assignment-04-university-helpdesk` | `POST /helpdesk/chat` | `8085` | Custom Tool + Zod |
| 05 | `assignment-05-expense-assistant` | `POST /expenses/chat` | `8086` | Multiple Custom Tools |
| 06 | `assignment-06-shopping-advisor` | `POST /shopping/chat` | `8087` | Internal Tools + Tavily Search |

## Setup & Run

Inside any assignment folder:

```bash
cd assignment-01-customer-support
npm install
```

Create a `.env` file (never commit `.env`):

```dotenv
PORT=8082
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
# Required only for assignments 03 and 06:
TAVILY_API_KEY=your_tavily_api_key
```

Start the server:

```bash
npm start
```

## Notes

- All endpoints validate inputs and return `400` on invalid requests, `502` on upstream failures or empty AI outputs, and `200` with `{ "response": "..." }`.
- Postman response and terminal tool-execution screenshots are saved in each assignment's `screenshorts/` folder.
