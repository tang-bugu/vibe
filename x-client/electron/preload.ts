import { contextBridge, ipcRenderer } from 'electron';

const electronAPI = {
  sendMessage: (channel: string, data: unknown): void => {
    const validChannels = ['fromMain', 'toMain'];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  receiveMessage: (channel: string, func: (...args: unknown[]) => void): void => {
    const validChannels = ['fromMain', 'toMain'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => func(...args));
    }
  },
  removeListener: (channel: string, func: (...args: unknown[]) => void): void => {
    const validChannels = ['fromMain', 'toMain'];
    if (validChannels.includes(channel)) {
      ipcRenderer.removeListener(channel, func);
    }
  },
  invoke: (channel: string, ...args: unknown[]): Promise<unknown> => {
    return ipcRenderer.invoke(channel, ...args);
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

export type ElectronAPI = typeof electronAPI;
