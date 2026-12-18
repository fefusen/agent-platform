"use client";

import { useQuery } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { useTRPC } from "@/utils/trpc";

export default function Dashboard({ session }: { session: typeof authClient.$Infer.Session }) {
  const trpc = useTRPC();
  const privateData = useQuery(trpc.privateData.queryOptions());

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="glass rounded-2xl p-5">
        <h2 className="font-semibold">账号信息</h2>
        <p className="mt-2 text-sm text-muted-foreground">名称：{session.user.name}</p>
        <p className="mt-1 text-sm text-muted-foreground">邮箱：{session.user.email}</p>
      </div>
      <div className="glass rounded-2xl p-5">
        <h2 className="font-semibold">连接状态</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          API：{privateData.data?.message ?? "加载中…"}
        </p>
      </div>
    </div>
  );
}
