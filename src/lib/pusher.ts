import Pusher from "pusher";
import { env } from "@/env";

// Check if Pusher is properly configured
export const isPusherConfiguredServer = () => {
  return Boolean(
    env.PUSHER_APP_ID && 
    env.PUSHER_KEY && 
    env.PUSHER_SECRET && 
    env.PUSHER_CLUSTER &&
    env.PUSHER_KEY !== 'your-actual-pusher-key' &&
    env.PUSHER_KEY !== 'dev-key'
  );
};

// Server-side Pusher instance (only use on server)
// Will be null if not properly configured
export const pusherServer = isPusherConfiguredServer() ? new Pusher({
  appId: env.PUSHER_APP_ID!,
  key: env.PUSHER_KEY!,
  secret: env.PUSHER_SECRET!,
  cluster: env.PUSHER_CLUSTER!,
  useTLS: true,
}) : null;

// Client-side Pusher configuration (safe to use on client)
export const pusherConfig = {
  key: env.NEXT_PUBLIC_PUSHER_KEY || '',
  cluster: env.NEXT_PUBLIC_PUSHER_CLUSTER || 'mt1',
};

// Helper function to safely trigger Pusher events
export const triggerPusherEvent = async (
  channel: string,
  event: string,
  data: any
) => {
  if (!pusherServer) {
    console.warn("⚠️ Pusher not configured - skipping event:", { channel, event });
    return null;
  }

  try {
    return await pusherServer.trigger(channel, event, data);
  } catch (error) {
    console.error("❌ Failed to trigger Pusher event:", error);
    return null;
  }
};
