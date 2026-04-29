import { defineConfig } from 'vite'

export default defineConfig({
    server: {
        host: true,
        port: 5173,
        strictPort: true,
        allowedHosts: [
            'localhost',
            '127.0.0.1',
            'dash-cupping-cost.ngrok-free.dev',
            '.ngrok-free.dev',
            '.ngrok.io'
        ]
    }
})
