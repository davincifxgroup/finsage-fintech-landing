import type { NextConfig } from "next";

const staticExport = process.env.STATIC_EXPORT === "true";

/*
 * Advisor images and developer avatars are optimized here from the catalog server, and only
 * from its public catalog folder. A local catalog (review) needs the local-address exception,
 * which is never set for another host.
 */
function catalogImages(): NextConfig["images"] {
  const api = process.env.ACCESS_CATALOG_API_URL?.trim();
  if (!api) return undefined;
  const { protocol, hostname, port } = new URL(api);
  return {
    remotePatterns: [
      { protocol: protocol === "https:" ? "https" : "http", hostname, port, pathname: "/media/access_catalog/**", search: "" },
    ],
    dangerouslyAllowLocalIP: hostname === "127.0.0.1" || hostname === "localhost",
  };
}

const nextConfig: NextConfig = {
  images: catalogImages(),
  allowedDevOrigins: ["127.0.0.1"],
  reactStrictMode: true,
  ...(staticExport && {
    output: "export",
    basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
