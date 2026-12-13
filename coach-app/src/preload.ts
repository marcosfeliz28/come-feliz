/* Central de Marcos: the only bridge between the window and the main process. A fixed list of channels. */
import { contextBridge, ipcRenderer } from 'electron';

const CHANNELS = [
  'lock:status',
  'lock:activity',
  'lock:unlock',
  'lock:recover',
  'lock:set',
  'lock:now',
  'setup:status',
  'setup:create',
  'setup:publicKeys',
  'setup:backup',
  'setup:restore',
  'care:export',
  'care:import',
  'settings:server',
  'clients:name',
  'clients:care',
  'clients:acceptKey',
  'clients:resendPlans',
  'checkins:review',
  'broadcasts:list',
  'broadcasts:create',
  'broadcasts:delete',
  'bsend:plan',
  'bsend:start',
  'bsend:status',
  'bsend:retry',
  'bsend:stop',
  'bsend:forget',
  'replies:list',
  'replies:save',
  'chat:threads',
  'chat:messages',
  'chat:sendText',
  'chat:sendAudio',
  'chat:sendPdf',
  'chat:checkinPhoto',
  'chat:whatsappText',
  'plans:list',
  'plans:send',
  'plans:delete',
  'template:load',
  'template:publish',
  'services:list',
  'services:intake',
  'services:deliver',
  'services:currentPlan',
  'services:deliverVersion',
  'drafts:load',
  'drafts:save',
  'services:status',
  'services:previewPdf',
  'services:setCoach',
  'services:history',
  'services:planLimit',
  'settings:coachFilter',
  'settings:pdfOptions',
  'assistant:settings',
  'assistant:setAuto',
  'assistant:setFaq',
  'assistant:draft',
  'assistant:summary',
  'assistant:today',
  'assistant:setExcluded',
  'assistant:isExcluded',
] as const;

contextBridge.exposeInMainWorld('central', {
  invoke: (channel: string, ...args: unknown[]) => {
    if (!(CHANNELS as readonly string[]).includes(channel)) return Promise.resolve({ ok: false, error: 'Canal no permitido.' });
    return ipcRenderer.invoke(channel, ...args);
  },
  onChanged: (fn: () => void) => {
    ipcRenderer.on('chat:changed', () => fn());
  },
  // L3-31: the main process locked the Central (time without use, Windows locked, «Bloquear ahora»).
  onLocked: (fn: () => void) => {
    ipcRenderer.on('central:locked', () => fn());
  },
});
