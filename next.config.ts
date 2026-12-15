import type { NextConfig } from "next";

// scripts/build-android.mjs가 설정합니다. Android 앱에는 화면만 정적으로 넣습니다.
const android = process.env.BUILD_TARGET === "android";

const nextConfig: NextConfig = {
  // 정적 내보내기는 POST 라우트를 지원하지 않습니다. 화면(.tsx)만 남기고
  // API 라우트(.ts)를 빼면 서버 코드와 키도 앱에 들어가지 않습니다.
  ...(android && { output: "export", pageExtensions: ["tsx"] }),
  experimental: {
    agentFeedback: true,
  },
  // 정적 내보내기는 PPR을 지원하지 않습니다.
  cacheComponents: !android,
  partialPrefetching: !android,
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
