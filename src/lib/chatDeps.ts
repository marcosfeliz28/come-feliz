import { chatFile, chatInfo, chatList, chatRead, chatRegisterKey, chatSend } from './api';
import { chatKeys, chatRandom, coachKeyPin } from './chatKeys';
import type { ChatDeps } from './chatClient';

/** The phone's real chat dependencies (server calls, SecureStore key, expo-crypto), shared by the chat screens. */
export const chatDeps: ChatDeps = {
  random: chatRandom,
  keys: chatKeys,
  info: chatInfo,
  registerKey: chatRegisterKey,
  send: chatSend,
  list: chatList,
  read: chatRead,
  file: chatFile,
  coachKeyPin,
};

/** Scoped transport for a mounted check-in; other chat routes keep their contract. */
export function checkInChatDeps(isCurrent: () => boolean): ChatDeps {
  return {
    ...chatDeps,
    info: () => chatInfo(isCurrent),
    registerKey: (key) => chatRegisterKey(key, isCurrent),
    send: (id, kind, box) => chatSend(id, kind, box, isCurrent),
  };
}
