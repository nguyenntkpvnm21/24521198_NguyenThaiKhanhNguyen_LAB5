import { useEffect, useLayoutEffect, useRef } from 'react';
import Pusher from 'pusher-js';
import { useAppDispatch, useAppState } from '../context/appContexts.js';
import { isMessageForRoom } from '../lib/chatRooms.js';

// Dependencies are [roomId, dispatch] only: messages must never re-open the socket.
export default function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();
  const { roomGeneration } = useAppState();
  const current = useRef(null);

  useLayoutEffect(() => {
    const context = { roomId, roomGeneration };
    current.current = context;
    return () => { if (current.current === context) current.current = null; };
  }, [roomId, roomGeneration]);

  useEffect(() => {
    if (!roomId) return undefined;
    const context = current.current;
    let active = true;

    const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });
    const channelName = `room-${roomId}`;
    const channel = pusher.subscribe(channelName);
    channel.bind('chat-message', (payload) => {
      if (!active || current.current !== context || !isMessageForRoom(payload, roomId)) return;
      dispatch({ type: 'ADD_MESSAGE', payload, meta: context });
    });

    return () => {
      active = false;
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]);
}
