const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Front-end only MVP: fully static site, no server (ADR #9).
  output: "export",
  // Empty for the custom domain (feriadex.com) and locally. Set
  // NEXT_PUBLIC_BASE_PATH only to host under a sub-path (e.g. "/feriadex").
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  reactStrictMode: true,
  // Workspace packages ship TypeScript source; let Next transpile them.
  transpilePackages: [
    "@feriadex/core",
    "@feriadex/holidays",
    "@feriadex/policies",
    "@feriadex/i18n",
  ],
};

export default nextConfig;
