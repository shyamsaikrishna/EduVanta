/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['localhost', 'eduvanta-storage.supabase.co'],
  },
  transpilePackages: ['@eduvanta/ui', '@eduvanta/utils'],
};

module.exports = nextConfig;