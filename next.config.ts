import type { NextConfig } from "next";

// 2026-12-10: 첫 화면("/")을 새 홈페이지(public/index.html, 미디어 · 엔터테인먼트 AI 기술 기업)로 바꾼다.
// 새 홈페이지는 미리 묶어 둔 정적 파일(public/index.html · en.html · assets · img · frames · frames_m · video)이다.
// 예전 첫 화면(app/page.tsx)은 코드에 그대로 남아 있고, 되돌리려면 아래 rewrites 를 지우면 된다.
const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/index.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
