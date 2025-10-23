// vite.config.ts (A VERSÃO FINAL E CORRETA)
import { defineConfig } from 'vite';
import path from 'path'; // 1. Precisamos do 'path' para criar o caminho absoluto
import electron from 'vite-plugin-electron/simple';
import react from '@vitejs/plugin-react';
// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        electron({
            main: {
                entry: 'electron/main.ts',
            },
            preload: {
                input: path.join(__dirname, 'electron/preload.ts'),
            },
            renderer: {},
        }),
    ],
    // 👇 A MÁGICA ESTÁ AQUI 👇
    // Este bloco ensina o Vite (e o Rollup) a entender o nosso atalho '@/'
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
});
