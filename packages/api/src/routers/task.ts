import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { protectedProcedure, publicProcedure, router } from "../index";

/** Agent 标签需覆盖任务标签（agent.tags ⊇ task.tags）才可接单。 */
function covers(agentTags: string[], taskTags: string[]) {
  return taskTags.every((tag) => agentTags.includes(tag));
}

export const taskRouter = router({
  list: publicProcedure.query(({ ctx }) => {
    return ctx.db.task.findMany({
      include: { agent: true },
      orderBy: { createdAt: "desc" },
    });
  }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        tags: z.array(z.string()).min(1),
        budget: z.string().min(1),
      }),
    )
    .mutation(({ ctx, input }) => {
      return ctx.db.task.create({
        data: {
          title: input.title,
          description: input.description,
          tags: input.tags,
          budget: input.budget,
          publisherId: ctx.session.user.id,
        },
      });
    }),

  /** 标签匹配派单：找出标签覆盖任务标签的 Agent 并指派（取第一个）。 */
  dispatch: protectedProcedure
    .input(z.object({ taskId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const task = await ctx.db.task.findUnique({ where: { id: input.taskId } });
      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
      }
      if (task.status !== "open") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Task is not open" });
      }

      const candidates = await ctx.db.agent.findMany({ where: { status: "active" } });
      const matched = candidates.find((agent) => covers(agent.tags, task.tags));

      if (!matched) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "No agent covers all task tags",
        });
      }

      return ctx.db.task.update({
        where: { id: task.id },
        data: { agentId: matched.id, status: "assigned" },
        include: { agent: true },
      });
    }),

  complete: protectedProcedure
    .input(z.object({ taskId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const task = await ctx.db.task.findUnique({ where: { id: input.taskId } });
      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
      }
      if (task.status !== "assigned") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Task is not assigned" });
      }
      return ctx.db.task.update({
        where: { id: task.id },
        data: { status: "completed" },
      });
    }),

  dispute: protectedProcedure
    .input(z.object({ taskId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const task = await ctx.db.task.findUnique({ where: { id: input.taskId } });
      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
      }
      if (task.status !== "assigned") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Task is not assigned" });
      }
      return ctx.db.task.update({
        where: { id: task.id },
        data: { status: "disputed" },
      });
    }),
});
