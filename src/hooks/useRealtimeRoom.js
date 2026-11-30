import { useEffect } from 'react';
import Pusher from 'pusher-js';
import { useAppDispatch } from '../context/appContexts.js';

// Dependencies are [roomId, dispatch] only: messages must never re-open the socket.
export default function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!roomId) return undefined;

    const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });
    const channelName = `room-${roomId}`;
    const channel = pusher.subscribe(channelName);
    channel.bind('chat-message', (payload) => dispatch({ type: 'ADD_MESSAGE', payload }));

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]);
}