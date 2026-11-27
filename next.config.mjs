/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/',
        destination: '/discover',
        permanent: true,
      },
    ]
  },
  images: {
    loader: "custom",
    loaderFile: "./loader.js",
  },
  allowedDevOrigins: (() => {
    if (process.env.NODE_ENV !== 'development') {
      return [];
    }
    const clusterId = process.env.CLOUD_WORKSTATION_CLUSTER || 'cluster-ikslh4rdsnbqsvu5nw3v4dqjj2';
    return [`*.${clusterId}.cloudworkstations.dev`];
  })(),
  async rewrites() {
    const rewrites = [];

    if (process.env.NODE_ENV === "development") {
      rewrites.push({
        source: "/_fah/image/process",
        destination: "/api/image/process",
      });
    }

    return rewrites;
  },
};

export default nextConfig;
