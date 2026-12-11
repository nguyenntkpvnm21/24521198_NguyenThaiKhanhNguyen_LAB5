export const CHAT_ROOMS = Object.freeze([
  Object.freeze({ id: 'evidence-discussion', name: 'Community Appeal Hub' }),
  Object.freeze({ id: 'hen-ho-nhung-khong-yeu', name: 'Hen Ho Nhung Khong Yeu' }),
]);

export const getChatRoom = (roomId) => CHAT_ROOMS.find(room => room.id === roomId);

// The subscribed channel supplies room context for payloads without roomId.
export const isMessageForRoom = (message, roomId) => message !== null
  && typeof message === 'object' && !Array.isArray(message)
  && (message.roomId === undefined || message.roomId === roomId);
