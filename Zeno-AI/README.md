# AURA AI – Student Learning Assistant

AURA AI is an intelligent, student-focused AI Learning Assistant designed to help school, college, and engineering students understand academic subjects deeply, improve programming skills, and organize their study plans.

## Features

- **Overview**: Dashboard summary with quick access to all learning tools and session progress.
- **Subject Knowledge**: Structured 6-part explanations (Topic Introduction, Simple Explanation, Important Points, Example, Real-World Application, Quick Revision) across Mathematics, Physics, Chemistry, Computer Science, and more.
- **Coding Knowledge**: Support for Python, C, C++, Java, and JavaScript with line-by-line explanations, bug diagnosis, output tracing, and progressive hint-based coding exercises.
- **Personal Chat**: Friendly academic mentor chat with multi-turn context, Enter-to-send, and quick copy actions.
- **Academic Guidance**: Personalized study plans, exam strategies, daily learning goals, and time-management guidance.
- **Learning History**: Searchable local session archive with Markdown export.

## Project Structure (Standalone Python FastAPI Edition)

```text
Zeno-AI/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── ai_service.py
│   ├── prompts.py
│   └── requirements.txt
├── .env.example
├── .gitignore
└── README.md
```

## Local Setup Instructions (Python FastAPI)

1. Navigate into `Zeno-AI/backend`:
   ```bash
   cd Zeno-AI/backend
   ```

2. Create and activate a virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure environment variables inside `Zeno-AI/.env` (copy from `.env.example`):
   ```bash
   cp ../.env.example ../.env
   ```
   Set your OpenRouter key and preferred Llama model:
   ```env
   OPENROUTER_API_KEY=your_openrouter_api_key
   OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct
   ```

5. Start the FastAPI server with Uvicorn:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

6. Open `http://localhost:8000` in your browser.

## API Endpoints

- `GET /api/health` – Check server status and OpenRouter configuration.
- `POST /api/chat` – Multi-turn personal mentor chat.
- `POST /api/subject` – Structured 6-section academic explanations.
- `POST /api/coding` – Programming concepts, debugging, tracing, and guided exercises.
- `POST /api/guidance` – Personalized study schedules and academic strategies.
