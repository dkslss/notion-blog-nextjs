// next.config.ts
import type { NextConfig } from 'next';
import createMDX from '@next/mdx';

console.log('process.env.NODE_ENV : ',process.env.NODE_ENV);
console.log('process.env.ENV_NAME : ',process.env.ENV_NAME);
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'www.notion.so',
      },
      {
        protocol: 'https',
        hostname: 's3.us-west-2.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'prod-files-secure.s3.us-west-2.amazonaws.com',
      },
    ],
  },
  pageExtensions: ['ts', 'tsx', 'md', 'jsx', 'mdx', 'md'],
};

const withMDX = createMDX({
  // 필요한 마크다운 플러그인을 추가 할 수 있음.
});

export default withMDX(nextConfig);
