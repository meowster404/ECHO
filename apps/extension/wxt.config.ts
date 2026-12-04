import { defineConfig } from 'wxt';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// ESM-safe __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  srcDir: 'src',
  manifest: {
    name: 'ECHO — Debug Session Recorder',
    description: 'Capture, replay and share browser sessions to reproduce bugs',
    version: '0.1.0',
    permissions: ['storage', 'tabs', 'activeTab', 'scripting'],
    host_permissions: ['<all_urls>'],
    action: {
      default_popup: 'popup.html',
      default_title: 'ECHO',
      default_icon: {
        16: '/logo.png',
        32: '/logo.png',
        48: '/logo.png',
        128: '/logo.png',
      },
    },
    icons: {
      16: '/logo.png',
      32: '/logo.png',
      48: '/logo.png',
      128: '/logo.png',
    },
  },
  vite: () => ({
    resolve: {
      alias: {
        '@echo/types': resolve(__dirname, '../../packages/types/src'),
        '@echo/core': resolve(__dirname, '../../packages/core/src'),
        '@echo/ui': resolve(__dirname, '../../packages/ui/src'),
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom'],
    },
  }),
});
