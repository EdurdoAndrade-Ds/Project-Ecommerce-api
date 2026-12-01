/**
 * Configuração do Vite só para a captura (não altera frontend/vite.config.ts).
 * - raiz em frontend/, sem ler nenhum .env (envDir aponta para esta pasta);
 * - VITE_API_URL vazio: o app chama /produtos, /auth/client, /api/pedidos… no
 *   próprio host do preview, onde o Playwright responde com page.route();
 * - saída em tools/figma-staging/.cache (frontend/dist fica intocado).
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.resolve(aqui, '../../frontend');
const req = createRequire(path.join(frontend, 'package.json'));
const reactModule = req('@vitejs/plugin-react');
const react = reactModule.default ?? reactModule;

export default {
  root: frontend,
  envDir: aqui,
  plugins: [react()],
  define: { 'import.meta.env.VITE_API_URL': JSON.stringify('') },
  logLevel: 'error',
  build: { outDir: path.join(aqui, '.cache', 'dist'), emptyOutDir: true, sourcemap: false },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
};
