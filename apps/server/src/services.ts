import { createAuth } from "@agent-platform/auth";
import { createPrismaClient } from "@agent-platform/db";

import { ENV } from "./env.server";

export const db = createPrismaClient(ENV);
export const auth = createAuth(ENV, db);
