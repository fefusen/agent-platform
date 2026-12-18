import { protectedProcedure, publicProcedure, router } from "../index";
import { agentRouter } from "./agent";
import { taskRouter } from "./task";
import { walletRouter } from "./wallet";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => {
    return "OK";
  }),
  privateData: protectedProcedure.query(({ ctx }) => {
    return {
      message: "This is private",
      user: ctx.session.user,
    };
  }),
  agent: agentRouter,
  task: taskRouter,
  wallet: walletRouter,
});
export type AppRouter = typeof appRouter;
