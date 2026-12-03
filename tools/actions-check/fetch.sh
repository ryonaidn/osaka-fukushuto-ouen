#!/bin/sh
# actionlint のバイナリを取得する（.bin/ は git 管理外）。
set -e
cd "$(dirname "$0")"
VER=1.7.12
mkdir -p .bin
curl -sL -o .bin/actionlint.tgz "https://github.com/rhysd/actionlint/releases/download/v${VER}/actionlint_${VER}_linux_amd64.tar.gz"
tar xzf .bin/actionlint.tgz -C .bin actionlint
rm .bin/actionlint.tgz
echo "actionlint $(./.bin/actionlint --version | head -1) を .bin/ に配置しました"
