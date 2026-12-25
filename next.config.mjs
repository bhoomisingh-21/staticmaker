/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Clean links for the Burrow Chrome extension's pages (the files live in public/burrow/*.html)
  async rewrites() {
    return [
      { source: "/burrow", destination: "/burrow/index.html" },
      { source: "/burrow/:page(privacy|terms|data-deletion)", destination: "/burrow/:page.html" },
    ];
  },
};

export default nextConfig;
