import { z } from "zod";

import { protectedProcedure, publicProcedure, router } from "../index";

export const agentRouter = router({
  list: publicProcedure.query(({ ctx }) => {
    return ctx.db.agent.findMany({
      where: { status: "active" },
      orderBy: { createdAt: "desc" },
    });
  }),

  byId: publicProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    return ctx.db.agent.findUnique({ where: { id: input.id } });
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().min(1),
        tags: z.array(z.string()).min(1),
        endpoint: z.string().min(1),
      }),
    )
    .mutation(({ ctx, input }) => {
      return ctx.db.agent.create({
        data: {
          name: input.name,
          description: input.description,
          tags: input.tags,
          endpoint: input.endpoint,
          ownerId: ctx.session.user.id,
        },
      });
    }),
});
