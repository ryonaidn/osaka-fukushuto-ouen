# Building this web artifact

This directory is a web artifact — a lite static page: one self-contained
`index.html` plus any binary assets under `./assets/`, with no server, database,
or migrations (see `space.json` for its runtime and slug).

Build, audit, and ship it only through the web-artifact tools your builder
instructions describe. Do not hand-edit the built bundle under
`~/workspace/ts-spaces/<slug>/.space-build/`, and do not `bun run build`:
neither publishes the artifact.

If you are not the builder subagent (for example, the main assistant landed
here), do not build from this directory. List the existing artifacts and
request a change by describing the edit — that spawns a builder to do the
work.

## サイト運用ルール（Ryo指示）
- 動画の台本（ナレーション）は標準語の丁寧語（です・ます調）で書く（関西弁は入れない）。**2026-12-04 Ryo指示で全動画です・ます調に変更**（従来の「短くラフな常体は可」は廃止）。既存動画の標準語化・丁寧語化は低優先の継続タスク（最優先は「はじめての人向け動画」movie1 の丁寧語での再々制作）。進捗は series-state.md で管理する。
- 文字中心のページには画像・GIF・動画を添えて見やすくする。
- 素材のスタイル指針（2026-12-03 Ryo指示／2026-12-04明確化）：2015・2020年の当時の素材（吉村知事・松井市長の演説やSNS、大阪維新の会の資料）と黒田まりこ市議の投稿は、訴え方（有権者の具体的な疑問・不安を見出しにして短く直接答えるスタイル）を制作（GIF・動画・画像）の参考にするためのもの。素材そのものの紹介・まとめ掲載・転載はしない。取り入れるのは訴え方のエッセンスだけで、文言・構成・見せ方はこちらで新しく作り上げる。
- 記事の目線（2026-12-13 Ryo指示）：このサイトは賛成を増やすためのサイトなので、記事は賛成目線で書く。ただし「賛成目線」「賛成の立場から」等の立場ラベルは記事内に書かない。「可能性がある」等の留保は書かず、現時点で決まっていない・起こっていないことは言い切る。反対派の「言い過ぎ」主張は事実と違う印象を与えるものとして誤りと同等に扱う。
- 選挙とチラシ（2026-12-14 Ryo決定）：大阪市長選の告示（2027-03-28予定）前に、特定候補者（「現職」など誰か分かる表現を含む）への投票・支持と住民投票の賛成を結び付けるチラシ等は格納しない（事前運動とみなされるおそれ）。告示前は政策に寄せた表現（例「副首都構想を進めるなら、住民投票は賛成へ」、v42.0で格納済み）を使う。「横山市長に投票するなら賛成へ」版は単発ジョブ fukushuto-yokoyama-flyer-20270328（2027-03-28 10:00）で、立候補届出とネット選挙運動の要件を確認してから格納する。
