// 화면을 out/에 정적으로 내보내 Android 프로젝트에 복사합니다.
// 내보내기가 .next를 덮어쓰므로, 마지막에 PC 서버용 빌드를 되돌려 놓습니다.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const run = (command, env = {}) => {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit", env: { ...process.env, ...env } });
};

// Windows에서 내보내면 화면이 요청하는 __next.scan.__PAGE__.txt 가
// __next.scan/__PAGE__.txt 로 만들어져 404가 납니다. 이름을 맞춰 줍니다.
function flatten(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const full = path.join(dir, entry.name);
    flatten(full);
    if (!entry.name.startsWith("__next.")) continue;
    for (const file of fs.readdirSync(full))
      fs.renameSync(path.join(full, file), path.join(dir, `${entry.name}.${file}`));
    fs.rmdirSync(full);
  }
}

run("npx next build", { BUILD_TARGET: "android" });
flatten("out");
run("npx cap sync android");
run("npx next build");
