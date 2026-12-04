import { defineBackground } from 'wxt/sandbox';
import { EchoDatabase } from '@echo/core/storage';
import type { ExtensionMessage, ExtensionResponse } from '@echo/types';

/**
 * Background Service Worker
 *
 * This worker is STATELESS. It can be suspended by Chrome at any time.
 * All recording state lives in IndexedDB (EchoDatabase), not in memory.
 *
 * Responsibilities:
 *  - Receive messages from popup and content scripts
 *  - Coordinate recording lifecycle by sending commands to the active tab's content script
 *  - Trigger archive export via the content script
 */
export default defineBackground(() => {
  const db = new EchoDatabase();

  chrome.runtime.onMessage.addListener(
    (message: ExtensionMessage, sender, sendResponse: (r: ExtensionResponse) => void) => {
      handleMessage(message, sender, sendResponse, db);
      // Return true to keep the message channel open for async response
      return true;
    },
  );
});

async function handleMessage(
  message: ExtensionMessage,
  sender: chrome.runtime.MessageSender,
  sendResponse: (r: ExtensionResponse) => void,
  db: EchoDatabase,
): Promise<void> {
  try {
    switch (message.type) {
      case 'GET_STATUS': {
        const session = await db.getActiveSession();
        sendResponse({
          type: 'STATUS',
          state: session?.state ?? 'idle',
          sessionId: session?.sessionId ?? null,
          elapsedMs: session
            ? Date.now() - session.metadata.startedAt
            : 0,
        });
        break;
      }

      case 'START_RECORDING': {
        // Forward to the active tab's content script
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const tabId = tabs[0]?.id;
        if (tabId == null) {
          sendResponse({ type: 'ERROR', message: 'No active tab found' });
          return;
        }
        const response = await chrome.tabs.sendMessage(tabId, message);
        sendResponse(response as ExtensionResponse);
        break;
      }

      case 'STOP_RECORDING':
      case 'PAUSE_RECORDING':
      case 'RESUME_RECORDING':
      case 'EXPORT_SESSION':
      case 'ADD_SCREENSHOT': {
        // Forward lifecycle commands to the active tab
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const tabId = tabs[0]?.id;
        if (tabId == null) {
          sendResponse({ type: 'ERROR', message: 'No active tab found' });
          return;
        }
        const response = await chrome.tabs.sendMessage(tabId, message);
        sendResponse(response as ExtensionResponse);
        break;
      }

      default:
        sendResponse({ type: 'ERROR', message: 'Unknown message type' });
    }
  } catch (err) {
    sendResponse({
      type: 'ERROR',
      message: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
