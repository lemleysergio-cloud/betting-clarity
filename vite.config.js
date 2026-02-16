import { defineConfig } from 'vite';

// Trigger restart for new dependencies

export default defineConfig({
    root: '.',
    server: {
        host: true, // Listen on all addresses (0.0.0.0)
        port: 5173,
    },
    build: {
        outDir: 'dist',
    }
});
