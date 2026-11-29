import { chatFile, chatInfo, chatList, chatRead, chatRegisterKey, chatSend } from './api';
import { chatKeys, chatRandom } from './chatKeys';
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
};
