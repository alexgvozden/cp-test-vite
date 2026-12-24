import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

function cpScript(env: Record<string, string>): Plugin {
  return {
    name: 'cp-script',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const key = env.VITE_CP_KEY ?? '';
        if (!key) {
          return html.replace(/\n\s*<script[^>]*continuousproduct\.com[^>]*><\/script>/, '');
        }
        const release = env.VITE_CP_RELEASE ?? '';
        return html
          .replace('%VITE_CP_KEY%', key)
          .replace('%VITE_CP_RELEASE%', release);
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env: Record<string, string> = {
    ...loadEnv(mode, process.cwd(), 'VITE_'),
    ...(process.env as Record<string, string>),
  };

  return {
    base: '/cp-test-vite/',
    plugins: [react(), cpScript(env)],
    test: {
      environment: 'jsdom',
      setupFiles: './src/setupTests.ts',
    },
  };
});
