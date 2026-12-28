#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export HOST=127.0.0.1 PORT=41875
url="http://$HOST:$PORT"
if curl -fsS "$url/api/health" >/dev/null 2>&1; then
  open "$url"
  exit 0
fi
if ! command -v node >/dev/null; then
  echo "需要 Node.js 22 或更新版本。"
  exit 1
fi
echo "复习站正在运行。使用期间请保持此窗口打开，按 Control+C 停止。"
( for i in {1..40}; do
    if curl -fsS "$url/api/health" >/dev/null 2>&1; then open "$url"; break; fi
    sleep 0.2
  done ) &
exec node server/server.js
