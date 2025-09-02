"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import PusherJS, { Channel } from "pusher-js";
import { pusherConfig } from "@/lib/pusher-client";

export function usePusher() {
  const { data: session } = useSession();
  const [pusher, setPusher] = useState<PusherJS | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const channelRef = useRef<Channel | null>(null);

  useEffect(() => {
    if (!session?.user?.id) {
      return;
    }

    // Skip Pusher connection in development if using placeholder credentials
    if (pusherConfig.key === "dev-key") {
      console.warn("Pusher is using placeholder credentials. Real-time notifications will not work.");
      return;
    }

    // Initialize Pusher
    const pusherInstance = new PusherJS(pusherConfig.key, {
      cluster: pusherConfig.cluster,
      authEndpoint: "/api/pusher/auth",
      auth: {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    });

    pusherInstance.connection.bind("connected", () => {
      console.log("Pusher connected");
      setIsConnected(true);
    });

    pusherInstance.connection.bind("disconnected", () => {
      console.log("Pusher disconnected");
      setIsConnected(false);
    });

    pusherInstance.connection.bind("failed", () => {
      console.warn("Pusher connection failed");
      setIsConnected(false);
    });

    setPusher(pusherInstance);

    // Subscribe to user's private channel
    const channelName = `private-user-${session.user.id}`;
    const channel = pusherInstance.subscribe(channelName);
    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        pusherInstance.unsubscribe(channelRef.current.name);
      }
      pusherInstance.disconnect();
    };
  }, [session?.user?.id]);

  const subscribeToEvent = (eventName: string, callback: (data: any) => void) => {
    if (channelRef.current) {
      channelRef.current.bind(eventName, callback);
    }
  };

  const unsubscribeFromEvent = (eventName: string, callback: (data: any) => void) => {
    if (channelRef.current) {
      channelRef.current.unbind(eventName, callback);
    }
  };

  return {
    pusher,
    isConnected,
    subscribeToEvent,
    unsubscribeFromEvent,
    channel: channelRef.current,
  };
}
