// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
//   reactCompiler: true,
//   reactStrictMode: true,
//   experimental: {
//     serverActions: {
//       allowedOrigins: ['localhost:3000'],
//     },
//   },
//   webpack: (config, { isServer }) => {
//     if (!isServer) {
//       config.resolve.fallback = {
//         ...config.resolve.fallback,
//         fs: false,
//         net: false,
//         tls: false,
//         crypto: false,
//       };
//     }
//     return config;
//   },
//   output: 'standalone',
// };

// export default nextConfig;


/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:4000', 'localhost:3000'],
    },
  },
  // Remove webpack config, use turbopack instead
  turbopack: {}, // This silences the warning
  output: 'standalone',
};

module.exports = nextConfig;