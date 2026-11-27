import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Não gerar arquivos de regras para ferramentas externas na raiz do projeto.
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
