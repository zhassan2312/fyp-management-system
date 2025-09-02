import Pusher from "pusher";
import { env } from "@/env";

// Server-side Pusher instance (only use on server)
export const pusherServer = new Pusher({
  appId: env.PUSHER_APP_ID,
  key: env.PUSHER_KEY,
  secret: env.PUSHER_SECRET,
  cluster: env.PUSHER_CLUSTER,
  useTLS: true,
});

// Client-side Pusher configuration (safe to use on client)
export const pusherConfig = {
  key: env.NEXT_PUBLIC_PUSHER_KEY,
  cluster: env.NEXT_PUBLIC_PUSHER_CLUSTER,
};
