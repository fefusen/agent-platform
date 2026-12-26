import type { Session } from "@agent-platform/auth";
import type { Database } from "@agent-platform/db";

export type LlmConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
};

export type Context = {
  session: Session | null;
  db: Database;
  llm: LlmConfig;
};
