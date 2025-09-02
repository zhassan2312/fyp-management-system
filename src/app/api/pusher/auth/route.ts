import { NextRequest } from "next/server";
import { auth } from "@/server/auth";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: NextRequest) {
  const session = await auth();
  
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.text();
  const params = new URLSearchParams(body);
  const socketId = params.get("socket_id");
  const channelName = params.get("channel_name");

  if (!socketId || !channelName) {
    return Response.json({ error: "Missing socket_id or channel_name" }, { status: 400 });
  }

  // Only allow users to subscribe to their own private channels
  const expectedChannel = `private-user-${session.user.id}`;
  if (channelName !== expectedChannel) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const authResponse = pusherServer.authorizeChannel(socketId, channelName, {
    user_id: session.user.id,
    user_info: {
      name: session.user.email,
      role: session.user.role,
    },
  });

  return Response.json(authResponse);
}
