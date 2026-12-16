import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://neatline.dev'

    const staticPages = [
        '/',
        '/about',
        '/projects',
        '/services',
        '/estimate',
        '/contact',
        '/sitemap',
        '/discord-bot',
        '/ai-chatbot-development',
        '/mobile-app-development',
        '/cookie-policy',
        '/privacy-policy',
        '/terms-of-service'
    ]

    return staticPages.map((route) => ({
        url: `${baseUrl}${route === '/' ? '' : route}`,
        changeFrequency: route === '/' ? 'weekly' as const : route === '/estimate' || route === '/projects' ? 'monthly' as const : 'yearly' as const,
        priority: route === '/' ? 1 : route === '/estimate' ? 0.95 : route === '/ai-chatbot-development' ? 0.9 : 0.7,
    }))
}
