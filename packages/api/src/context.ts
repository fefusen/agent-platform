import type { Session } from "@agent-platform/auth";
import type { Database } from "@agent-platform/db";

export type Context = {
  session: Session | null;
  db: Database;
};
