import { protectedProcedure, router } from "../index";

const WALLET_KINDS = ["earning", "funding", "staking"] as const;

/** 三钱包：Agent 收益、发任务资金、质押生息资产。 */
export const walletRouter = router({
  mine: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;
    for (const kind of WALLET_KINDS) {
      const existing = await ctx.db.wallet.findUnique({
        where: { userId_kind: { userId, kind } },
      });
      if (!existing) {
        await ctx.db.wallet.create({ data: { userId, kind } });
      }
    }
    return ctx.db.wallet.findMany({ where: { userId }, orderBy: { kind: "asc" } });
  }),
});
