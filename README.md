# AI Chat Assistant — Full-Stack LLM Integration

A production-deployed, full-stack AI chat application built on OpenAI's **Responses API**. It holds context-aware, multi-turn conversations, renders rich Markdown answers, and keeps the API key entirely on the server.

**🔗 Live demo:** https://server-production-089a9546.up.railway.app\
**🧑‍💻 Built end to end by:** [Rajan Karmakar](https://github.com/rajankarmakar), from architecture and backend to UI and deployment\
**🌐 Website:** [rajankarmaker.com](https://rajankarmaker.com) · **▶️ YouTube:** [@RajanKarmaker](https://www.youtube.com/@RajanKarmaker)

---

## The problem

Wiring an LLM into a real product takes more than one call to `openai.chat()`. A usable AI feature has to solve several engineering problems at once:

| Problem | Why it matters |
| --- | --- |
| **Conversation memory** | LLMs are stateless. Without context management, the bot forgets everything after each message. |
| **Token cost** | The naive fix (resending the full chat history on every request) grows cost and latency with every turn. |
| **API key security** | Calling OpenAI from the browser exposes your secret key to anyone who opens DevTools. |
| **Untrusted input** | User prompts must be validated before they reach a paid API. |
| **Real-world UX** | Users expect typing feedback, Markdown output, keyboard shortcuts, auto-scroll and clear error states. |
| **Shipping it** | A demo on `localhost` proves little. It has to run on real infrastructure. |

## How I solved it

### 1. Server-side conversation state with `previous_response_id`
Instead of resending the whole history on every turn, the server uses the OpenAI **Responses API**'s `previous_response_id` chaining. Each browser session gets a UUID, and the server maps it to the ID of the last OpenAI response:

```ts
const response = await client.responses.create({
    model: 'gpt-4o-mini',
    input: prompt,
    previous_response_id: conversationRepository.getConversionId(conversationId),
});
conversationRepository.setConversationId(conversationId, response.id);
```

**Result:** each request sends only the new message. OpenAI holds the context, so the payload size stays constant however long the conversation runs.

### 2. Backend proxy that keeps the API key off the client
The React app never talks to OpenAI directly. All LLM traffic goes through an Express endpoint (`POST /api/chat`), so the key exists only as a server-side environment variable.

### 3. Validated, typed request pipeline
Every request is checked with a **Zod** schema before it reaches the model. The schema enforces a trimmed, non-empty prompt, a 1,000-character limit and a valid UUID conversation ID. Invalid requests are rejected with a `400` before any tokens are spent. LLM failures are caught, logged and returned as a safe, generic `500`, so no internals leak to the client.

### 4. Controlled model behaviour
- **`gpt-4o-mini`**: chosen for fast responses at low cost per token.
- **`temperature: 0.2`**: keeps answers focused and consistent.
- **`max_output_tokens`**: caps the cost of every single response.

### 5. Clean, layered backend architecture
The backend is split into layers, each with one responsibility, so swapping the LLM provider or the storage layer touches a single file:

```
routers.ts                      → HTTP routes
controllers/chat.controller.ts  → validation + HTTP error handling
services/chat.service.ts        → LLM orchestration (OpenAI calls)
repositories/conversation.repository.ts → conversation state storage
```

### 6. A polished chat UX
- Markdown rendering of model output (lists, code, bold, and so on) with `react-markdown`
- Animated typing indicator while the model is responding
- **Enter** to send, **Shift+Enter** for a new line
- Smooth auto-scroll to the latest message
- Client-side validation: the send button is disabled for empty or whitespace-only input
- Inline error message when a request fails
- Built from small, reusable components: `ChatBot`, `ChatMessages`, `ChatInput`, `TypingIndicator`

---

## Architecture

```mermaid
flowchart LR
    U[User] --> C["React client<br/>(Vite + Tailwind)"]
    C -- "POST /api/chat<br/>{ prompt, conversationId }" --> S["Express server<br/>(Bun)"]
    S --> V{"Zod<br/>validation"}
    V -- invalid --> E[400 response]
    V -- valid --> SV[Chat service]
    SV <--> R[("Conversation repository<br/>conversationId → last response id")]
    SV -- "responses.create<br/>+ previous_response_id" --> O[OpenAI Responses API<br/>gpt-4o-mini]
    O --> SV --> C
```

In production, a **single Railway service** runs the Express server, which serves both the API and the built React app. Because they share one origin, no CORS setup is needed and there is only one thing to deploy.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| **AI / LLM** | OpenAI Responses API, `gpt-4o-mini`, official `openai` Node SDK |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, react-hook-form, react-markdown, Axios |
| **Backend** | Bun runtime, Express 5, TypeScript, Zod |
| **Architecture** | Monorepo with Bun workspaces (`packages/client`, `packages/server`), layered controller → service → repository design |
| **Developer tooling** | Prettier, Husky + lint-staged pre-commit hooks, ESLint, `concurrently` to run client and server together |
| **Deployment** | Railway (single service serving the API and the static client) |

---

## Engineering decisions and trade-offs

These are the decisions I made while building and shipping this project, and why.

- **Railway over Vercel.** Vercel would run the backend as serverless functions, where in-memory state doesn't survive between requests and chat memory would break at random. I chose a long-running server on Railway, which fits the current architecture, and documented the serverless-ready alternative (moving the conversation ID to the client or to Redis).
- **One deployable instead of two.** Having Express serve the Vite build removes CORS configuration, a second hosting bill and cross-origin environment wiring.
- **Debugging production failures.** When the deployed chat returned generic 500s, I reproduced the failure locally, added structured error logging and traced it to an invalid API key (`401 invalid_api_key`). That confirmed the code was correct and the problem was configuration.
- **Security fix.** During review I found and removed a debug route that would have exposed the OpenAI key publicly.
- **Known limitation, stated plainly.** Conversation state lives in an in-memory `Map`, so it is lost when the server restarts and won't work across several replicas. The repository layer isolates this, so moving to Redis or a database is a one-file change.

---

## Running locally

**Prerequisites:** [Bun](https://bun.sh) ≥ 1.3 and an OpenAI API key.

```bash
# 1. Install all workspace dependencies
bun install

# 2. Add your OpenAI key
cp packages/server/.env.example packages/server/.env
# then edit packages/server/.env → OPENAI_API_KEY=sk-...

# 3. Start the client (Vite) and server (Express) together
bun run dev
```

The client runs on Vite's dev server and proxies `/api` requests to the Express server on port `3000`.

### Production build

```bash
bun run build   # builds the React client into packages/client/dist
bun run start   # starts Express, serving the API and the built client
```

### API

`POST /api/chat`

```json
// request
{ "prompt": "Explain closures in JavaScript", "conversationId": "<uuid>" }

// response
{ "message": "A closure is ..." }
```

---

## Roadmap

- [ ] **Streaming responses** (SSE), so tokens appear as they're generated
- [ ] **Persistent conversation storage** (Redis/Postgres) for multi-instance scaling
- [ ] **Rate limiting** per client to protect API spend
- [ ] **System prompt / persona configuration**
- [ ] **Automated tests** for the validation layer and chat service (mocked OpenAI client)
- [ ] **RAG**: ground answers in custom documents using embeddings and a vector store

---

## About me

I'm a full-stack developer focused on building practical, production-ready AI features: integrating LLMs into real products with attention to cost, security, architecture and user experience.

📫 Open to opportunities. Find me here:

- 🌐 **Website:** [rajankarmaker.com](https://rajankarmaker.com)
- ▶️ **YouTube:** [@RajanKarmaker](https://www.youtube.com/@RajanKarmaker)
- 💻 **GitHub:** [rajankarmakar](https://github.com/rajankarmakar)
