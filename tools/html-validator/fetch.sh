#!/bin/sh
# Nu Html Checker（vnu.jar）と実行用 JRE を取得する（.bin/ は git 管理外）。
# この VM には Java が無いため、Temurin JRE を同梱する形にした。
set -e
cd "$(dirname "$0")"
mkdir -p .bin
if [ ! -f .bin/vnu.jar ]; then
  curl -sL -o .bin/vnu.jar "https://github.com/validator/validator/releases/download/latest/vnu.jar"
fi
if [ ! -x .bin/jre/bin/java ]; then
  curl -sL -o .bin/jre.tgz "https://api.adoptium.net/v3/binary/latest/21/ga/linux/x64/jre/hotspot/normal/eclipse"
  tar xzf .bin/jre.tgz -C .bin
  mv .bin/jdk-*-jre .bin/jre
  rm .bin/jre.tgz
fi
echo "vnu $(./.bin/jre/bin/java -jar .bin/vnu.jar --version) / JRE 21 を .bin/ に配置しました"
