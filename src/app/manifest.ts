import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Neatline | Custom Software, Discord Bot & AI Development Agency',
        short_name: 'Neatline',
        description: 'Neatline is a custom software agency specializing in Discord bots, mobile apps, backend APIs, and AI chatbots.',
        start_url: '/',
        display: 'standalone',
        background_color: '#080e1a',
        theme_color: '#080e1a',
        icons: [
            {
                src: '/icon-192.png',
                sizes: '192x192',
                type: 'image/png',
            },
            {
                src: '/logo-brand.png',
                sizes: '512x512',
                type: 'image/png',
            },
        ],
    }
}
