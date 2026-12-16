// Ponte segura entre a página e o app. A página só existe no modo app quando window.kp existe.
const { contextBridge, ipcRenderer } = require('electron');

let aoReceber = null;
ipcRenderer.on('audio', (_, chunk) => aoReceber && aoReceber(chunk));

// Guarda o último aviso de atualização caso chegue antes da página se inscrever
let ultimoUpdate = null, aoUpdate = null;
ipcRenderer.on('update', (_, d) => { ultimoUpdate = d; if (aoUpdate) aoUpdate(d); });

contextBridge.exposeInMainWorld('kp', {
  fontes: () => ipcRenderer.invoke('fontes'),
  usarFonte: id => ipcRenderer.invoke('usar-fonte', id),
  audioIniciar: (cb, aoErro) => {
    aoReceber = cb;
    ipcRenderer.removeAllListeners('audio-erro');
    ipcRenderer.on('audio-erro', (_, msg) => aoErro(msg));
    return ipcRenderer.invoke('audio-iniciar');
  },
  audioParar: () => { aoReceber = null; return ipcRenderer.invoke('audio-parar'); },
  aoUpdate: cb => { aoUpdate = cb; if (ultimoUpdate) cb(ultimoUpdate); },
  atualizar: () => ipcRenderer.invoke('update-baixar'),
  verificarUpdate: () => ipcRenderer.invoke('update-verificar'),
  instalar: () => ipcRenderer.invoke('update-instalar'),
  discord: d => ipcRenderer.invoke('discord', d),
  icone: cor => ipcRenderer.invoke('icone', cor)
});
