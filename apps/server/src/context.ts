import type { Context as ApiContext } from "@agent-platform/api/context";
import type { Context as HonoContext } from "hono";

import { ENV } from "./env.server";
import { auth, db } from "./services";

export type CreateContextOptions = {
  context: HonoContext;
};

export async function createContext({ context }: CreateContextOptions): Promise<ApiContext> {
  const session = await auth.api.getSession({
    headers: context.req.raw.headers,
  });
  return {
    db,
    session,
    llm: {
      apiKey: ENV.LLM_API_KEY,
      baseUrl: ENV.LLM_BASE_URL,
      model: ENV.LLM_MODEL,
    },
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
