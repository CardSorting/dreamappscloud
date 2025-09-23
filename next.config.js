/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow images from Unsplash for mock data
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
    // Enable image optimization and caching for local images
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days cache for local images
    dangerouslyAllowSVG: true, // Allow SVG for fallback images
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Don&apos;t resolve 'fs' module on the client to prevent this error on build
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        'pg-native': false,
      };
    }

    // Exclude pg-native from being bundled
    config.externals = config.externals ?? [];
    config.externals.push('pg-native');

    // Suppress BullMQ critical dependency warnings
    config.ignoreWarnings = [
      ...(config.ignoreWarnings ?? []),
      {
        module: /node_modules\/bullmq\/dist\/esm\/classes\/child-processor\.js/,
        message:
          /Critical dependency: the request of a dependency is an expression/,
      },
    ];

    return config;
  },
};

export default nextConfig;
