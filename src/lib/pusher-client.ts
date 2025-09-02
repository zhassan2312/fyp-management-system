// Client-side Pusher configuration
// This file is safe to import in client components

export const pusherConfig = {
  key: process.env.NEXT_PUBLIC_PUSHER_KEY || '',
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'mt1',
};

// Check if Pusher is properly configured
export const isPusherConfigured = () => {
  return Boolean(
    process.env.NEXT_PUBLIC_PUSHER_KEY && 
    process.env.NEXT_PUBLIC_PUSHER_CLUSTER &&
    process.env.NEXT_PUBLIC_PUSHER_KEY !== 'your-actual-pusher-key' &&
    process.env.NEXT_PUBLIC_PUSHER_KEY !== 'dev-key'
  );
};

// Log warning if using placeholder credentials
if (typeof window !== 'undefined' && !isPusherConfigured()) {
  console.warn('⚠️ Pusher is using placeholder credentials. Real-time notifications will not work. Please set up proper Pusher credentials in your .env file.');
}
