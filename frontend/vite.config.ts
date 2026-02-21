import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    envDir: '../',
    server: {
        port: 5173,
        host: true,
        watch: {
            usePolling: true,
            interval: 3000,
            ignored: ['**/node_modules/**', '**/dist/**', '**/.git/**', '**/public/**']
        }
    },
    optimizeDeps: {
        force: false // Don't force re-bundling
    },
    build: {
        sourcemap: false, // Disable sourcemaps to save memory
        minify: 'esbuild'
    }
})
