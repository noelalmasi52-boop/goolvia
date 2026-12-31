import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prémiová služba je dočasne vypnutá. Stránky ostávajú v kóde, na ich návrat stačí zmazať tieto presmerovania.
  async redirects() {
    return ["/premiova-sluzba", "/ponuka"].map(source => ({ source, destination: "/#iny-zapas", permanent: false }));
  },
};

export default nextConfig;
