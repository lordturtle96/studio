# FoundryFlow – Tri‑Agent Orchestrator MVP

This is an end-to-end, production-ready starter that implements the Hypatia → Hectae → Hella personas, a handoff decision engine, context sharing, Firestore persistence, Pub/Sub hooks, cost controls, a unified API, and a Tailwind/shadcn React chat UI.

## Getting Started

Error: Module not found: Can't resolve '@radix-ui/react-separator'
  2 |
  3 | import * as React from "react"
> 4 | import * as SeparatorPrimitive from "@radix-ui/react-separator"
    | ^
  5 |
  6 | import { cn } from "@/lib/utils"
  7 |

https://nextjs.org/docs/messages/module-not-found

Import trace for requested module:
./src/components/CharacterPanel.tsx
./src/components/ChatUI.tsx
./src/app/page.tsx
    at <unknown> (https://nextjs.org/docs/messages/module-not-found)
    at getNotFoundError (file:///home/user/studio/node_modules/next/dist/build/webpack/plugins/wellknown-errors-plugin/parseNotFoundError.js:124:16)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)
    at async getModuleBuildError (file:///home/user/studio/node_modules/next/dist/build/webpack/plugins/wellknown-errors-plugin/webpackModuleError.js:104:27)
    at async (file:///home/user/studio/node_modules/next/dist/build/webpack/plugins/wellknown-errors-plugin/index.js:29:49)
    at async (file:///home/user/studio/node_modules/next/dist/build/webpack/plugins/wellknown-errors-plugin/index.js:27:21)
1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Set up environment variables:**
    Copy `.env.example` to `.env` and fill in your API keys and configuration.

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
