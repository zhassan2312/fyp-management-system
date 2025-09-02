// Client-side Pusher configuration
// This file is safe to import in client components

export const pusherConfig = {
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
};
