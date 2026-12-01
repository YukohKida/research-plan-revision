# WORKING_DRAFT：修正版の研究計画

> 原本（source/）に、**利用者が Yes と判定した提案だけ**を反映した版です。
> 初回の実行で原本をこのファイルにコピーし、以後は判定 Yes の提案を反映するたびに更新します。
> 変更箇所には `<!-- P-xxx -->` の印を付けます。

> 2026-12-01 の初回実行で `source/01_研究計画書.md` をそのままコピーした（以下、原本の全文）。

---

# シーン文脈によるアニマシー知覚の操作：先行研究と実験計画（草案）

Nov 11, 2026 · @喜田悠功

## 0. 前提と要約

同じ動きをする一つの点が、背景のシーンによって「生き物」に見えたり「物」に見えたりするかを調べる。主実験（実験1）では、落ち葉らしいシーンとハエらしいシーンの上で点を動かし、生物／無生物の判断の境界がどれだけ動くかを心理物理的に測る。あわせて、その変化が判断の偏りではなく見えの変化であるかを、複数の指標で切り分ける。

この計画書は単独で読めるように書いた。必要な用語、先行研究、式、参考文献はすべてこの文書の中にある。

**研究の問いと前提**

- 問い：文脈を付与することで、知覚を意図的に操作できるか。最初の対象はアニマシー（生き物らしさ）の知覚とする。
- 「意図的に」は、**実験者が文脈を与えて知覚を変える**という意味に取った。参加者が自分で見え方を切り替える意味ではない。
- 刺激は Schultz & Bülthoff (2013) の単一ドット刺激。一つの運動パラメータ b を 0（落ち葉のような動き）から 1（ハエのような動き）まで連続的に変えられる。
- 脳波などの生理指標は使わず、心理物理と行動指標だけで行う。
- 将来は同じ枠組みを錯視などに広げることを想定している。

**用語**

| 用語 | この計画書での意味 |
| --- | --- |
| アニマシー | 対象が生きているように見えること。本計画では、点の動きだけから生じるものを扱う |
| b | 点の動きを決めるパラメータ。0 に近いほど落ち葉らしく、1 に近いほどハエらしい |
| 心理測定関数 | b を横軸、「生きている」と答えた割合を縦軸にとった S 字の曲線 |
| PSE（主観的等価点） | 「生きている」と答える割合が50%になる b の値。生物と無生物の境界の位置を表す |
| JND（弁別閾） | 心理測定関数の傾きから求める、b の違いを見分ける細かさ。小さいほど感度が高い |
| σ（感覚の不確かさ） | 点の動きの見えにくさ。提示時間を短くすると大きくなる。JND は σ に比例する |
| 事前分布 | 刺激を見る前から持っている予想。シーンが「ここで動く小さなものは何か」という予想を与えると考える |
| μ\_c、σ\_c | シーンが与える予想の向き（b のどのあたりを予想させるか）と、その予想の幅（小さいほど強い予想） |
| 再現課題 | 見た動きを、比較用の点の b を自分で調整して再現する課題。「どう見えたか」を測る |

**計画の骨子**

1. 文脈はシーンの背景で与える。シーンと物体の整合性の研究では、曖昧な物体の解釈がシーンで変わることが繰り返し示されている。同じ動きでも背景で生物にも無生物にも見えるという直接の先例（Wheatley et al., 2007）もある（第1章 A・F）。
2. 主指標は PSE とする。文脈が予想として働くなら、動くのは境界の位置（PSE）で、感度（JND）は動かないと予測されるためである（2.1節）。
3. PSE の移動は、見えが変わらなくても生じる。固定的な反応バイアス、推測、推論的判断の三つである。これらを、σ の操作、再現課題、シーンを出す順序、確信度で切り分ける（2.2節、第4章）。
4. 主仮説は「シーンが見えそのものを変える」（予測処理の立場）とする。ただし、判断だけが変わるという結果になっても、アニマシーは知覚か推論かという論争への答えとして意味がある。

**この版での変更点**

前の版では、実験1の文脈を語ラベル（「葉」「ハエ」という語を先に見せる）としていた。この版ではシーン背景に替え、語ラベル版は派生実験（3.3節）に移した。理由は二つある。語の効果は小さいと見込まれること。シーンには直接の先例と厚い理論的背景があること。

決めてほしい点は第6章にまとめた。

## 1. 直接参考になる先行研究

「同じ運動や同じ顔でも、文脈で判断が動く」ことを示した研究は複数ある。ただしその多くは、判断バイアスと知覚の変化を切り分けていない。そのため D の方法論が本計画の要になる。実験1に直接関わるのは A（アニマシーと文脈）、D（知覚と判断の切り分け）、F（シーン文脈）、G（知覚か推論かの論争）である。B と C は、派生実験と実験2・3の根拠として残した。

### A. アニマシー × 文脈（直接の前例）

| 文献 | 文脈の与え方と結果 | 本研究で借りる点 |
| --- | --- | --- |
| [Schultz & Bülthoff (2013)](https://jov.arvojournals.org/article.aspx?articleid=2121424) | 文脈なし。b を6水準（0〜1）で操作し、3.3秒呈示後に yes/no 判断。56名中41名で有意な累積ガウスフィット。PSE は b 範囲の45%、JND は26%。約1割が逆向き。二次課題を加えるとデータがノイジーになり、傾きが浅くなった | 文脈なしの基準値、b 水準の置き方、逆向き観察者の扱い。注意負荷だけで JND が悪化しうる根拠 |
| [Schultz & Bülthoff (2019)](https://is.mpg.de/publications/item_3051980) | 同じ刺激で fMRI。頭頂間溝の一領域が知覚されたアニマシーを段階的に反映 | 刺激の妥当性の補強 |
| [Tremoulet & Feldman (2006)](https://works.bepress.com/patrice-tremoulet/2) | 単一の動く標的のそばに静止ドットやパドルを置いた。配置によって評定が上がり、衝突で運動が説明できると下がった | 同じ運動でも文脈で評定が上下両方向に動く前例 |
| [Parovel, Guidi, & Kreß (2018)](https://usiena-air.unisi.it/handle/11365/1028195) | 小さな正方形を単独、または第2の正方形と呈示し、一対比較と評定で測定。静的文脈より動的文脈で強い | 一対比較法 |
| [Parovel & Guidi (2020)](https://usiena-air.unisi.it/retrieve/e0feeaa9-5049-44d2-e053-6605fe0a8db0/Parovel%2c%20Guidi%2c%202020%20i-perception.pdf) | もう一方から意図的に逃げるように見える文脈で、遠ざかる標的の速さが過大評価された。この文脈はアニマシーの印象も強い | 見えた速さのような知覚的な量も文脈で変わりうるという前例。再現課題の根拠 |
| [Wheatley, Milleville, & Martin (2007)](https://www.psychologicalscience.org/journals/psychological-science/j.1467-9280.2007.01923.x/) | 同じ動く物体（12種）に、アニメイトを示す背景（例：スケートリンク）と示さない背景を用意し、スケーターにもコマにも見えるようにした（fMRI） | 実験1の直接の先例。参加者が選んだ解釈は背景の狙いと88%一致した。ただし測ったのは解釈の選択で、境界の移動量や見えの変化は測っていない。各図形に背景を一つだけ割り当て、解釈の持ち越しを避けた点も借りる |
| [Chandler-Mather et al. (2020)](https://link.springer.com/10.3758/s13414-019-01843-z) | 非生物的に動く単一ドットを「人の指さし動作の記録」と教示した群は、生物的運動群と同じ注意の手がかり効果を示した。「コンピュータ生成」と教示した対照群とは異なった | 教示で信念を与える方法。教示そのものの効果を統制する対照群 |

### B. 社会・感情的文脈とアニマシーの閾

| 文献 | 文脈の与え方と結果 | 本研究で借りる点 |
| --- | --- | --- |
| [Powers et al. (2014)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4192003) | 人形↔人の顔モーフで animate/inanimate 判断し、Weibull で閾を推定。将来の孤立を予告された群（n = 22）は、つながりを予告された群（n = 20）より閾が低い | 連続体＋心理測定関数で、文脈効果を「閾の移動」として示した最も近い前例 |
| [Hackel, Looser, & Van Bavel (2014)](https://spsp.org/news-center/character-context-blog/group-membership-shapes-mind-perception) | 同様の顔モーフ。内集団の顔は63%、外集団の顔は67%の人間らしさで「心がある」と判断された | 効果量の目安（連続体上で数%の移動） |
| [Maij et al. (2019)](https://dare.uva.nl/id/aa4a7834-585c-47f6-b479-0d133bff8d6b) | 6実験（N = 233）。弱〜中程度の脅威操作（画像、音楽、VR）は、人の検出や意図の検出を増やさなかった | 脅威・恐怖による操作は効果が出にくい |
| [Szymanek, Nenadalová, & Van Leeuwen (2025)](https://www.phil.muni.cz/en/research/publishing-and-editorial-activities-of-the-faculty/overview-of-publishing-and-scientific-activities/2463578) | 事前登録研究（199名）。VR の森で存在を「敵対的」と紹介しても、誤検出は増えなかった | 同上 |

### C. 言語・期待が運動知覚の感度とバイアスを変える

| 文献 | 文脈の与え方と結果 | 本研究で借りる点 |
| --- | --- | --- |
| [Meteyard, Bahrami, & Vigliocco (2007)](https://centaur.reading.ac.uk/17124/) | 上下の運動動詞を聞きながら閾レベルの運動を検出。方向が合わない動詞で d′ が低下 | 言語文脈は感度（d′）も変えうる |
| [Pavan, Skujevskis, & Baggio (2013)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3622040/) | 運動語の後にドット運動の上下を 2AFC で判断。閾の運動では一致語で d′ が上がり、閾上では RT だけが変わった。語の開始から450 ms で最大 | 文脈効果は曖昧な刺激（PSE 付近）で最大になるという予測。ラベル→刺激の間隔 |
| [Slivac et al. (2021)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8390742/) | 語ラベルの手がかりが、ポイントライト生物的運動の知覚と誤知覚を偏らせた。ラベルが含む生物的運動の特徴が多いほど効果が大きい | ラベルの作り方（どの特徴を含めるか） |
| [Szymanek, Senderecka, & Hohol (2026)](https://mcll.uj.edu.pl/wp-content/uploads/2026/01/Szymanek-Senderecka-Hohol_2026_PBR.pdf) | 「歩行者は75%／25%」と教示（実際は50%）。ノイズ入りポイントライトの検出で、効果は基準 c に現れた。ノイズが強いほど大きく、目的を推測しなかった人だけに見られた | 期待効果はまず基準に出る。感覚が不確かなほど大きい。気づきの確認が必須 |
| [Chalk, Seitz, & Seriès (2010)](https://core.ac.uk/download/28962499.pdf) | 運動方向の統計をすばやく学習し、頻出方向へ引き寄せられる知覚と、刺激なしでの「見えた」報告が生じた | 学習で作る事前分布（実験2） |
| [Sotiropoulos, Seitz, & Seriès (2011)](https://homepages.inf.ed.ac.uk/pseries/pdfs/SotiropoulosCB.pdf) | 高速刺激に繰り返しさらすと、低コントラストでの方向錯視が逆転した。反応バイアスでは説明できないことも確認 | 事前分布の変化を反応バイアスと切り分けて示す論法 |
| [Gekas et al. (2013)](https://nottingham-repository.worktribe.com/output/4745868/complexity-and-specificity-of-experimentally-induced-expectations-in-motion-perception) | 赤と緑のドットに別々の方向分布を与えた。片方が一様だと共通の事前分布しか学習されず、両方に構造があると色ごとの事前分布ができた | 文脈手がかりごとの事前分布は条件次第でしか学習されない（実験2の注意点） |

### D. 知覚と判断を切り分ける方法

| 文献 | 内容 | 本研究で借りる点 |
| --- | --- | --- |
| [Firestone & Scholl (2016)](https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/cognition-does-not-affect-perception-evaluating-the-evidence-for-topdown-effects/920E2AE74C642DD3CB3FA8160EA1D84A) | トップダウン効果の報告に共通する6つの落とし穴（判断と知覚の混同、課題要求、注意の効果など）を整理し、点検表を提示 | 計画全体の点検表 |
| [Morgan et al. (2012)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3264850) | 「迷ったら片方を選べ」と教示するだけで、心理測定関数の傾きを変えずに中心（PSE）だけが動いた。変えたフィードバックでも同様 | PSE の移動だけでは知覚の証拠にならない |
| [Witt et al. (2015)](https://amplab.colostate.edu/reprints/Witt_etal_SDT.pdf) | 知覚的な効果も SDT の基準 c に現れうる。d′ と c だけでは知覚か判断かを決められない | SDT 指標の限界 |
| [García-Pérez & Alcalá-Quintana (2013)](https://docta.ucm.es/entities/publication/a0a0e6b3-3532-4846-a3db-7f948bde97bd/full) | 単一刺激法の代わりに、「わからない」を含む3択の 2AFC を使えば、バイアスと知覚効果を分けられると主張 | 応答形式の候補 |
| [Jogan & Stocker (2014)](https://www.sas.upenn.edu/~astocker/lab/publications-files/journals/JOV2014/Jogan_Stocker2014a.html) | テストが2つの参照のどちらに近いかを判断させる 2AFC で、知覚バイアスと弁別性を偏りなく推定 | 応答形式の候補 |
| [Linares, Aguilar-Lleyda, & López-Moliner (2019)](https://elifesciences.org/articles/43994) | 知覚と応答カテゴリの対応を教示で入れ替え、32名中30名に感覚バイアス、15名に決定バイアスを検出 | 応答の対応付けを入れ替える統制 |
| [Sánchez-Fuenzalida et al. (2023)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10622870) | 刺激が消えた後に「判断課題」か「長さの再現課題」かを知らせた。錯視は両方を動かし、報酬と出現確率の操作は判断だけを動かした。反応時間のモデル（ドリフト拡散モデル）のパラメータだけでは分類できない | **課題の事後指定＋再現課題**。本計画の中心的な統制 |
| [Rossel et al. (2022)](https://research.dial.uclouvain.be/handle/2078.5/105982) | ぼかした画像2枚のぼけを合わせる知覚的マッチング。予測できる文脈の物体・シーンほど鮮明に見えた | マッチングで「見え」を測る方法 |
| [Yon et al. (2021)](https://research.gold.ac.uk/id/eprint/28364) | 行為から予期される結果の方を「あった」と報告しやすい。計算モデルで、偏りが開始点ではなく証拠蓄積側にあると示した | 反応時間のモデル分析は補助的な証拠にはなる |

### E. 理論の枠組み

| 文献 | 内容 | 本研究で借りる点 |
| --- | --- | --- |
| [de Lange, Heilbron, & Kok (2018)](https://discovery.ucl.ac.uk/10056291/) | 期待は、予期した特徴への感度を上げることも、曖昧な入力で「何が見えるか」を偏らせることもある | JND の低下（感度）と PSE の移動（偏り）を別の仮説として立てる根拠 |

### F. シーン文脈と物体知覚

シーン（背景）が物体の認識を変えるという研究は1970年代から続いている。中心の論争は一貫して、「文脈は知覚を変えるのか、判断を偏らせるだけか」である。

| 文献 | 内容 | 本研究で借りる点 |
| --- | --- | --- |
| [Palmer (1975)](https://link.springer.com/article/10.3758/BF03197524) | 線画のシーンを先に見せ、続けて物体を短時間だけ見せて同定させた。正答率と、形が似た物体との取り違えは、シーンとの整合に強く左右された。確信度はあまり左右されなかった | シーンを先に見せる手続き、文脈なし条件、確信度の評定 |
| [Biederman, Mezzanotte, & Rabinowitz (1982)](https://www.cs.princeton.edu/courses/archive/spring08/cos598B/Readings/Biederman1982.pdf) | 物体とシーンの関係を5種類（遮蔽、支持、出現確率、位置、大きさ）に分け、どの違反も物体の検出を妨げることを示した | 「そこにありそうか」だけでなく、支持（重力）や大きさの整合もそろえる必要 |
| [Hollingworth & Henderson (1998)](https://typeset.io/pdf/does-consistent-scene-context-facilitate-object-perception-3dco44zvsv.pdf) | 検出課題での整合性効果は、推測や反応バイアスで説明できると指摘した。バイアスを統制すると、整合する物体の有利さは消えた | 判断説（文脈は物体の同定そのものには入らない）の代表。本研究が排除を試みる対立仮説 |
| [Davenport & Potter (2004)](https://www.bohrium.com/paper-details/scene-consistency-in-object-and-background-perception/812342335965757440-7752) | 背景を無視してよい課題でも、整合する背景の上の物体の方が正確に報告された | 背景が課題に無関係でも効果が出るという前例 |
| [Munneke, Brentari, & Peelen (2013)](https://www.frontiersin.org/articles/10.3389/fpsyg.2013.00552/full) | 物体と背景の色や形の重なりを統制した刺激でも整合性効果が残った。注意の向け方にもよらなかった | 低次特徴の重なりという交絡と、その統制の必要 |
| [Torralba (2003)](https://web.mit.edu/torralba/www/context_modeling.html); [Oliva & Torralba (2007)](https://people.csail.mit.edu/torralba/publications/reviewPapers/TrendsInCog.pdf) | シーン全体の粗い特徴から、物体の有無や位置の事前確率を計算できるとするモデル。物体そのものの情報が乏しいほど、文脈が認識を左右する | 「シーン＝事前分布」という本計画のモデル（2.1節）の出典 |
| [Lauer et al. (2018)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6168578/) | 空間配置を壊してテクスチャの統計だけを残したシーンでも、弱い文脈効果が残った | 中立条件の作り方。テクスチャを残すと完全には中立にならない |
| [Brandman & Peelen (2017)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6596648) | ボカして曖昧にした物体の「生物か無生物か」の脳内表現が、シーンの上では視覚皮質で強まった。シーンだけでは生じなかった | 「物体のみ／シーンのみ／両方」の三条件で、文脈からの推測と統合を分ける設計 |
| [Wischnewski & Peelen (2021)](https://elifesciences.org/articles/69736) | 磁気刺激で、刺激開始から160〜200 ms の場面選択的皮質と、260〜300 ms の物体選択的皮質を妨げると、文脈に基づく認識だけが悪化した | 文脈が視覚処理の中で働くことの、現状で最も強い証拠。ただし静止画の物体についてのもの |
| [Spaak, Peelen, & de Lange (2022)](https://www.psychologicalscience.org/journals/psychological-science/09567976211032676/) | 刺激が明瞭なときは逆に、シーンに整合しない物体の方がよく知覚された。反応バイアスでは説明できない | 文脈が解釈を引き寄せるのは曖昧な刺激に限られる。b の水準を境界付近に集める根拠 |
| [Peelen, Berlot, & de Lange (2024)](https://www.nature.com/articles/s44159-023-00254-0) | 総説。物体とシーンが互いに予想を与え合う確率的な推論として整理した（予測処理）。曖昧なら文脈側へ引き寄せられ、明瞭なら不整合が目立つ | 本計画の主仮説の理論的な根拠 |
| [Tal et al. (2024)](https://people1.socsci.tau.ac.il/mu/mudriklab/files/2024/02/1s2.0S0010945224000091main.pdf) | ボカして輪郭が似た物体の対（魚と葉など）を、一方に整合するシーンと組み合わせて二択で答えさせた。シーンに整合する回答は、同時提示で約67%、シーンが先で約77%、物体が先で約58%。シーンが意識されないと効果はなかった | 静止画での最も近い先例。効果量の目安、シーンをはっきり見せる必要、提示順序の操作。知覚か判断かは区別していない |
| [Joubert et al. (2008)](https://hal-univ-tlse3.archives-ouvertes.fr/CERCO/hal-00335901) | 一瞬だけ見せた写真から動物を検出する課題で、動物を不整合な都市の背景に貼ると、正答が約10%減り、反応が約16 ms 遅れた | 「生き物かどうか」の判断にシーンが早くから効く証拠 |
| [Wurm & Schubotz (2017)](https://link.springer.com/content/pdf/10.3758/s13423-016-1108-4.pdf) | 日常動作の動画を、動作に合う部屋・合わない部屋・中立な部屋で見せた。動作をモザイクで見えにくくすると、合う部屋で正答率が上がった | 動く刺激でも、見えにくいときに文脈が効くという前例。中立文脈条件 |

### G. アニマシーは知覚か、推論か

アニマシーには、シーン文脈と同じ論争がある。文脈でアニマシーが変わるという先行研究は、著者自身によって推論説の根拠として解釈されてきた。そのため本研究で PSE が動いても、読者はまず推論として読むと考えておく必要がある。

| 文献 | 内容 | 本研究で借りる点 |
| --- | --- | --- |
| [Gelman, Durgin, & Kaufman (1995)](https://core.ac.uk/download/76222745.pdf) | 同じ軌跡の球を、灰色の長方形一つで作った「環境」の有無や種類を変えて見せた。環境が軌跡と合うと生き物という解釈が優勢になった。「軌跡は解釈に影響するが、決めはしない」と結論 | 単一物体と環境でアニマシーが変わる最初期の先例。推論説の代表 |
| Tremoulet & Feldman (2006)（A の表を参照） | アニマシーの帰属は、対象に最小限の心的能力を帰属することを伴うと結論した | 同上 |
| Scholl & Tremoulet (2000); Scholl & Gao (2013); [Parovel (2023)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10273680/) | アニマシーは速く、自動的で、知識に逆らっても生じ、表示の細部に強く依存する。これらを根拠に、高次の解釈ではなく視覚処理だとする | 知覚説の代表。「教示や知識に逆らっても効果が残るか」という基準（派生実験1b） |
| [Thurman & Lu (2016)](https://cvl.psych.ucla.edu/wp-content/uploads/sites/162/2021/03/A63.Thurman_Lu.JOV_.2016.pdf) | 背景に群衆がいると、歩く人の向きの知覚が群衆の向きへ偏った。回転する四角では偏らなかった。ベイズモデルの事前確率の調整で説明できた | 文脈を事前分布としてモデルで定量する前例 |
| [van Buren & Scholl (2025)](https://perception.yale.edu/Brian/bjs-pubs.html) | ある効果が視覚処理か高次の判断かを見分けるためのテストを提案した（要旨のみ確認） | 切り分けの方法論の参考 |

**空白地帯**：調べた範囲では、「自然なシーンの背景」「アニマシーが連続的に変わる動きの刺激」「境界の移動の心理物理的な定量」の三つをそろえた研究は見つからなかった。最も近い三つは、それぞれ一つずつ欠いている。Gelman et al. (1995) は環境が長方形一つで、指標が評定。Wheatley et al. (2007) は解釈の選択だけ。Tal et al. (2024) は静止画で、曖昧さが一点だけ。実験1はこの空白を埋める。ただし、引用関係を全件たどったわけではないので、論文化の前に系統的な検索が必要である（第6章）。

## 2. 先行研究から導かれる設計上の論点

論点は二つある。一つ目は従属変数で、JND だけを測ると、文脈効果として最も起こりやすい PSE の移動を取り逃す（2.1節）。二つ目は解釈で、PSE が動いても、それだけでは見えが変わった証拠にならない（2.2節）。残りの節は、統制条件と文脈の選び方を扱う。

### 2.1 JND だけでは文脈効果を捉えられない

文脈を事前分布とみなす最も単純なベイズ観察者を考える。感覚測定値 x は平均 b、分散 σ² の正規分布に従う。文脈は平均 μ\_c、分散 σ\_c² の事前分布を与える。事後平均が基準 k を超えたら「生きている」と答える。

```latex
m = w\,x + (1-w)\,\mu_c, \quad w = \frac{\sigma_c^2}{\sigma_c^2 + \sigma^2}
\\
P(\text{animate} \mid b) = \Phi\!\left(\frac{b - \mathrm{PSE}_c}{\sigma}\right), \quad \mathrm{PSE}_c - k = \frac{\sigma^2}{\sigma_c^2}\,(k - \mu_c)
```

- 心理測定関数の傾き（JND は σ に比例）は変わらず、**PSE だけが動く**。したがって PSE を主指標にし、JND は「感度が上がる（sharpening）」という別仮説の指標として扱う（de Lange et al., 2018; Meteyard et al., 2007; Pavan et al., 2013）。
- PSE の移動量は σ² に比例し、感覚が不確かなほど大きい。一方、固定した基準のずらしは σ に依存しない。そこで刺激の信頼性を参加者内で操作すると、両者をある程度区別できる。Szymanek et al. (2026) でも、期待効果はノイズが強いほど大きかった。
- ただし、σ との関係で排除できるのは固定した基準のずらしだけである。「よく見えなかったらシーンに合わせて答える」という推測や、見えたものをシーンの知識と合わせて推論する判断も、不確かなほど強く効く。2.2節の収束指標が必要である。

このモデルは、シーン文脈の計算モデル（Torralba, 2003）をアニマシーに当てはめたものである。そこでは、物体 O の確からしさが、物体自身の特徴 v\_L から得られる証拠と、シーン全体の特徴 v\_C が与える事前確率の積で表される。

```latex
P(O \mid v_L, v_C) \propto P(v_L \mid O)\,P(O \mid v_C)
```

本計画では、点の動きの観測 x が v\_L に、シーンが与える予想（平均 μ\_c、分散 σ\_c²）が P(O | v\_C) に当たる。落ち葉らしいシーンでは μ\_c が 0 に近く、ハエらしいシーンでは 1 に近い。

式の導出と読み方は、手順ごとに別のタブにまとめた：補足A：式の解説

### 2.2 PSE が動いても知覚の証拠にはならない

PSE の移動は、見えが変わらなくても生じる。Morgan et al. (2012) では、「迷ったら片方を選べ」と教示するだけで、傾きを変えずに PSE が動いた。見え以外の説明は三つあり、排除できる手段がそれぞれ異なる。

| 見え以外の説明 | 中身 | 排除に使う手段 |
| --- | --- | --- |
| 固定的な反応バイアス | 見えは同じで、どちらと答えるかの基準がシーンごとに一定量ずれる。実験の狙いに合わせて答えること（要求特性）も含む | σ の操作。一定量のずれは σ によって変わらない |
| 推測 | 点がよく見えなかった試行で、シーンを手がかりに答える | 点を出さない「シーンのみ」の試行、心理測定関数の上下の漸近線、確信度 |
| 推論的判断 | 見えは同じだが、それが何かを知識から推論する（「林の中だから、あの動きは落ち葉だろう」） | 再現課題、シーンを出す順序、教示への抵抗 |

**なぜ σ の操作では推論的判断を排除できないか**

見えが変わる場合（A）と、推論的判断の場合（B）を式で書くと、次のようになる。

```latex
\text{A:}\quad m = w\,x + (1-w)\,\mu_c \ \text{が見えになり、}\ m > k \ \text{なら「生きている」}
\\
\text{B:}\quad x \ \text{がそのまま見えになり、}\ w\,x + (1-w)\,\mu_c > k \ \text{なら「生きている」}
```

二つは同じ不等式である。違うのは、シーンの情報を見えに混ぜたか、判断のときに混ぜたかだけで、二択の回答の確率は完全に一致する。重み w が σ に依存するので、「PSE の移動が σ² に比例する」という予測も A と B の両方に現れる。違いが出るのは、「どう動いて見えたか」を直接尋ねたときだけである。

例えば、ハエらしいシーンの上で b = 0.40 の点を見たとする。A では点が実際よりハエらしく（例えば 0.50 に）見え、基準 0.45 を超えるので「生きている」と答える。B では点は 0.40 のまま見えているが、基準が下がるのでやはり「生きている」と答える。見た動きを再現させると、A では 0.50、B では 0.40 になる。

**推論的判断と見えの変化を分ける三つの手段**

1. **再現課題**：点とシーンが消えた後、中立な灰色の背景の上で比較用の点の b を調整し、見た動きを再現させる。判断か再現かは、刺激が消えてから知らせる（Sánchez-Fuenzalida et al., 2023）。同じ論文では、錯視は判断と再現の両方を動かし、報酬や出現確率の操作は判断だけを動かした。
2. **シーンを出す順序**：シーンを点の後に初めて出す試行を加える。シーンが見えに働くなら、点を見ているときにシーンがなければ効果は弱まる。判断のときに混ぜているなら、後から出しても同じだけ効く。
3. **教示への抵抗**：「背景は答えと無関係」と明示しても効果が残るかを見る（派生実験1b）。知識に逆らっても生じることは、知覚説が挙げる基準である（Scholl & Gao, 2013）。

どの手段にも弱点がある。再現では、記憶が「生き物だった」というカテゴリーの側へ引かれることがある。そのため、再現する試行では生物／無生物の判断を求めない。順序の操作では、直後に出たシーンが見えに遡って混ざる可能性があるので、点が消えてから間隔を空ける。教示は三つの中で最も弱く、自動的な連想は判断の段階でも教示に逆らって残りうる。そこで単独の指標には頯らず、複数の指標の一致で主張する。

SDT（信号検出理論）の感度 d′ と基準 c を求めても、この区別はできない。見えの変化も基準 c に現れうるからである（Witt et al., 2015）。

あわせて、実験後に段階的な聞き取りを行い、実験の狙いを推測した人としなかった人を分けて分析する。期待が歩行者の検出を変えることを示した Szymanek et al. (2026) では、効果は狙いを推測しなかった人だけに見られた。

### 2.3 文脈を足すだけで JND が悪化しうる

Schultz & Bülthoff (2013) の二次課題条件では、データがノイジーになり傾きが浅くなった。文脈の提示も注意を奪うので、内容に関係なく JND が大きくなりうる。対策として、負荷をそろえた**中立文脈条件**を置き、葉・ハエ文脈は中立文脈と比べる。「文脈なし」（黒い背景）は先行研究との対応を確かめる基準としてのみ使う。実験1では、シーンの位相をスクランブルした画像を中立文脈にする。明るさやコントラストは元のシーンと同じだが、何の場面かは分からない。

### 2.4 両方向の操作で一般的な反応傾向を打ち消す

葉文脈とハエ文脈は、中立文脈に対して PSE を逆向きに動かすと予測される。「何か提示されると生きていると答えやすい」といった一般的傾向では、逆向きの移動は起きない。効果量は PSE(葉) − PSE(ハエ) とする。顔モーフでは内集団と外集団の差が約4ポイント（63%と67%）だった（Hackel et al., 2014）。

### 2.5 3つの文脈カテゴリをドット刺激に当てはめる

文脈の与え方は、環境・エピソード（どこで、いつ）、意味・概念（何と一緒に）、社会・感情（どんな状況で）の三つに大別できる。それぞれの代表的な実験パラダイムを、ドット刺激に当てはめた場合の実装と適合度を表にした。実験1には「シーンと物体の整合性」を採用する。語ラベルや先行画像は統制しやすいが、効果が小さいと見込まれるため、派生実験に回す。

| カテゴリ | 原典パラダイム | ドット刺激での実装案 | 適合度 | 理由 |
| --- | --- | --- | --- | --- |
| 意味・概念 | 先行画像文脈（Ames et al., 2015） | 各試行の前に葉またはハエの写真（中立：無関係な物体） | ◎ | 先行・試行単位で、無作為化と両方向操作が容易 |
| 意味・概念 | 語ラベル（Meteyard 2007; Pavan 2013; Slivac 2021 も参照） | 「葉」「ハエ」「箱」などの語を刺激の前に呈示 | ◎ | 画像より低次特徴の統制が容易 |
| 意味・概念 | 物語への埋め込み（Dirix et al., 2019; Hasson et al., 2008） | ブロックの冒頭に短い物語（秋風の庭／虫の飛ぶ台所） | ○ | ブロック単位なので順序効果と交絡。順序の相殺か被験者間設計が必要 |
| 意味・概念 | シーンと物体の整合性（Brandman & Peelen, 2017; Biederman, 1972） | ドットを背景シーン上で動かす（Wheatley et al., 2007 型） | ◎ | 実験1で採用。直接の先例と理論的背景がある（第1章 F）。背景の輝度・コントラストが運動知覚を変えるので、位相スクランブル背景で統制する |
| 意味・概念 | 自然シーンでの探索（Eckstein et al., 2017; Henderson & Hollingworth, 1999; Wolfe et al., 2011） | シーン中のドット探索 | △ | 探索課題で、弁別閾の枠組みに乗らない |
| 意味・概念 | 視覚世界パラダイム（Tanenhaus et al., 1995; Altmann & Kamide, 1999） | 音声文＋ドット | △ | 本来の指標は視線。観察のためには視線計測が前提 |
| 環境・エピソード | 恐怖条件づけと文脈復帰（Bouton, 2002, 2004） | 背景色 A でフィードバックにより境界を学習、B で消去、A に戻してテスト | ○ | 文脈を「今どの状態にいるか」の手がかりとみなす枠組み（Heald et al., 2023）に乗る。ただしフィードバックで作る偏りは判断基準でも生じる（Morgan et al., 2012） |
| 環境・エピソード | 文脈依存記憶（Godden & Baddeley, 1975） | 学習時とテスト時の環境の一致・不一致 | △ | 想起が対象で、知覚の閾には直結しない |
| 社会・感情 | 情動的シーンの要旨（Righart & de Gelder, 2008） | 不快シーン／中立シーンの背景 | ○ | 脅威による操作は効果が出にくい（Maij et al., 2019; Szymanek et al., 2025） |
| 社会・感情 | 社会的状況の言語記述（Schwarz et al., 2013） | 試行前の短い状況文。または孤立の予告（Powers et al., 2014） | ○ | 連続体上の閾の移動という前例がある。被験者間で大きな N が必要 |

### 2.6 系列依存と統計学習の交絡

- 試行ごとに文脈を変えると、前試行の b や文脈が現試行の判断を引き寄せる。これは系列依存と呼ばれる現象である（Manassi & Whitney, 2024）。前試行の b と文脈を共変量としてモデルに入れる。
- 文脈が b を予測するなら、参加者はその統計を学習する（Chalk et al., 2010）。基準率の操作は判断だけを動かしうる（Sánchez-Fuenzalida et al., 2023）。そこで実験1では文脈を b と無相関にする。

## 3. 実験計画（案）

予備実験で刺激とシーン画像を確かめ、実験1で、シーン背景による PSE の移動と、それが見えの変化かどうかを検証する。実験2・3は別の種類の文脈への拡張で、範囲は実験1の結果を見て決める。以下の時間や試行数は仮の値で、予備実験で調整する。

### 3.1 予備実験：基準値、再現課題、シーン画像の確認

予備実験は三つに分ける。

- **予備A：刺激の基準値**（10〜15名）。文脈なし（黒い背景）で、b を 0〜1 の9水準にして無作為な順で提示する。確かめるのは次の四点である。(a) 自作した刺激で、先行研究の PSE（b の範囲の約45%）と JND（約26%）が再現されるか。(b) b が大きいほど「生きていない」と答える逆向きの人の割合（先行研究では約1割）。(c) 再現課題で調整した b が、実際の b に追従するか。(d) 提示時間を 3.3 秒から 1.5 秒に短くすると JND がどれだけ大きくなるか。これが σ の操作の強さになる。
- **予備B：シーン画像の評定**（約20名、オンラインでも可）。候補の写真を各カテゴリー30〜40枚集め、「この場面で小さなものが動いていたら、落ち葉と虫のどちらだと思うか」を7段階で評定してもらう。評定が両端に寄ったものから、落ち葉らしいシーンとハエらしいシーンを各12枚選ぶ。評定値は、実験1でシーンごとの予想の強さを表す変数としても使う。
- **予備C：シーン上での点の見えやすさ**（予備Aと同じ参加者）。選んだシーンと、その位相をスクランブルした画像の上で、点の動きの JND が黒い背景と大きく変わらないこと、カテゴリー間で差がないことを確かめる。差があれば、シーンのコントラストを下げるか、点に縁取りを付けて調整する。

予備Aで得た PSE のばらつきは、実験1の人数を決めるシミュレーションに使う。

### 3.2 実験1：シーン背景による文脈（主実験）

**目的**：次の三つを順に確かめる。

1. 自然なシーンの背景は、生物／無生物の境界（PSE）を b の単位でどれだけ動かすか。
2. その移動量は、点の動きが見えにくいほど（σ が大きいほど）大きくなるか。ならなければ、固定的な反応バイアスが疑われる。
3. その移動は「どう見えたか」にも現れるか。現れなければ、推論的判断が疑われる。

**設計**：参加者内、3（シーン：落ち葉らしい／ハエらしい／中立）× 9（b の水準）× 2（点の提示時間：3.3 秒／1.5 秒）。どのシーンも、どの b とも同じ回数だけ組み合わせる。つまりシーンは点の動きを予測しない。b の水準は、予備実験で求めた PSE の付近に密に置く。文脈が解釈を引き寄せるのは、刺激が曖昧なときだからである（第1章 F）。

**シーン画像**

- 落ち葉らしいシーンとハエらしいシーンを、予備Bの評定で各12枚選ぶ。特定の写真の特徴ではなく、カテゴリーの効果を見るためである。
- 中立条件は、上の24枚の位相をスクランブルした画像から12枚を使う。
- すべての画像で、平均輝度・コントラスト・空間周波数の分布をそろえる。細部を落とした（低域通過した）画像にする。場面の大まかな意味は粗い情報だけで伝わり、シーン内の個々の物体に注意が向くのを抑えられる。
- 点が動く範囲の近くに、目立つ物体を置かない。静止した物体が一つそばにあるだけで、アニマシーの評定は変わるからである（Tremoulet & Feldman, 2006）。
- 重力の向きと大きさをシーンと矛盾させない。点の大きさと速さが、そのシーンの縮尺で落ち葉にもハエにも見える範囲に収まるようにする。落ち葉らしい動きに下向きの成分があるかは、刺激の式を実装するときに確認する。見下ろす構図（林の地面、食卓など）に統一すれば、この矛盾を避けやすい。

**教示**：参加者には「点が生きているように見えたか」を尋ねる。落ち葉やハエという言葉は一度も使わない。先行研究と同じ尋ね方であり、回答の選択肢がシーンの内容と直接対応しない利点がある。背景については「後でどの背景が出たかを尋ねる」と伝え、ブロックの最後に再認テストを行う。これでシーンは確実に見られるが、点の判断とは別の課題として扱われる。シーンは意識されないと効果がないと報告されているので（Tal et al., 2024）、隠さずにはっきり見せる。

**試行の流れ**：固視 500 ms → シーンだけ 1 秒 → シーンの上で点が動く（3.3 秒または 1.5 秒）→ 灰色の画面 300 ms → 課題の指定 → 応答。シーンを先に見せるのは、予想を先に作らせるためである（Palmer, 1975）。課題が判断か再現かは、刺激が消えてから初めて知らせる。

&#91;embedded content: 実験1の1試行（シーンが先の場合）· 4段階のあと判断か再現に分岐\]

見ている間はどちらの課題になるか分からないため、判断だけに向けた方略をとりにくい。

**応答**

- 判断：「生きている／生きていない」と、その確信（高い／低い）を、4つのキーのどれか一つで答える。
- 再現：灰色の背景の上で比較用の点が動き続ける。矢印キーでその b を変え、「さっきの動きと同じ」になったところで決定する。b の初期値は試行ごとに無作為にする。再現の試行では、生きているかどうかは尋ねない。

**試行の種類と所要時間（試算）**

| 試行の種類 | 内訳 | 試行数 | 1試行（仮） | 合計 | 何を調べるか |
| --- | --- | --- | --- | --- | --- |
| 判断（シーンが先） | 3シーン × 9 b × 2提示時間 × 12回 | 648 | 平均 約6.2 秒 | 約67分 | PSE の移動と、その σ との関係 |
| 再現（シーンが先） | 3シーン × 境界付近の3 b × 2提示時間 × 6回 | 108 | 約16 秒 | 約29分 | 見えが変わったか |
| 判断（シーンが後） | 2シーン（落ち葉・ハエ）× 境界付近の5 b × 12回、3.3 秒のみ | 120 | 約7.3 秒 | 約15分 | 判断の段階だけで生じる効果の大きさ |
| シーンのみ | 3シーン × 12回。点は出さず、推測で答えてもらう | 36 | 約4 秒 | 約2分 | シーンだけからの推測の偏り |

合計は912試行、約113分（休憩を除く）になる。別の日の2回のセッション（休憩を含めて各約65分）に分ける。四種類の試行は、セッションの中で無作為に混ぜる。

- 「シーンが後」の試行では、点は中立背景の上で動く。点が消えて 500 ms 空けてから、シーンを1秒見せる。
- 1試行の時間は、固視・シーン・点・空白に、応答 約1.5 秒と試行間隔 0.5 秒を加えた値である（3.3 秒条件で 7.1 秒、1.5 秒条件で 5.3 秒）。
- 時間が足りなければ、まず判断の繰り返しを12回から10回に減らす（約11分短くなる）。次に、再現を 3.3 秒条件だけにする（約14分短くなる）。

**従属変数**

- 主指標：シーンが先の判断試行での PSE の差、PSE(落ち葉シーン) − PSE(ハエシーン)。ハエらしいシーンで「生きている」と答えやすくなれば、この差は正になる。
- 切り分けの指標：(a) PSE の差が 1.5 秒条件で 3.3 秒条件より大きいか。(b) 再現した b のシーン間の差。(c) シーンが後の試行での PSE の差。(d) シーンの向きに答えた試行の確信度。(e) シーンのみの試行で「生きている」と答えた割合。
- その他：JND、反応時間、背景の再認テストの成績。
- 実験後：「点は何に見えたか」の自由記述と、実験の狙いについての段階的な聞き取り。

**解析**

- 判断：参加者ごとの差を取り込んだ階層モデルで、心理測定関数を当てはめる。PSE と傾きはシーンと提示時間ごとに推定する。関数の上下の漸近線（b が両端でも0%や100%にならない分）もシーンごとに推定する。「見えなかったときにシーンで答える」推測は、PSE ではなくこの漸近線のずれとして現れる。前の試行の b・シーン・回答を共変量に入れる。
- 再現：「調整した b 〜 実際の b ＋ シーン ＋ 提示時間」で分析する。
- 知覚の寄与の指標：再現に現れたシーン間の差を、PSE の差で割った比。1 に近ければ PSE の移動は見えの変化で説明でき、0 に近ければ判断の段階の効果である。結果はどちらか一方にきれいに分かれるとは限らないので、この比で程度を表す。
- シーンごとの分析：予備Bの評定値（シーンがどれだけ一方を予想させるか）が強いシーンほど移動が大きいかを見る。
- 狙いを推測した人としなかった人で、効果を比べる。
- 刺激が明瞭な両端（b が 0 や 1 に近い）では、シーンに合わない動きの方が速く正確に答えられるかを補助的に見る。予測処理の立場に固有の予測である（Spaak et al., 2022）。

**人数**：仮に30〜40名。予備実験の推定値を使ったシミュレーションで確定する。効果の大きさの目安として、静止画の曖昧な物体では、シーンに整合する回答が58〜77%だった（Tal et al., 2024）。これは最も曖昧な一点での値で、b の単位での移動量に直すには予備実験の傾きが要る。

**除外基準（事前登録）**：中立条件で逆向きの関数を示す人、関数が当てはまらない人、背景の再認テストが偶然の水準の人、再現した b が実際の b に追従しない人。

### 3.3 実験1の派生

実験1で PSE の移動が確かめられた後に、必要なものを選んで行う。

- **1b 教示への抵抗**：参加者を二群に分け、一方にだけ「背景は無作為に選ばれており、点の答えとは関係がない」と明示する。それでも PSE の移動が残るかを見る（2.2節の手段3）。
- **1c シーンの予想の強さ**：予備Bの評定が強いシーンと弱いシーンを条件として分ける。モデル（2.1節）では、移動量はシーンの予想が強いほど（σ\_c が小さいほど）大きい。
- **1d 語ラベル・先行画像版**（前の版の実験1）：シーンの代わりに、点の前に語（「葉」「ハエ」、中立は「箱」など）か写真を 500 ms 見せる。語は低次の視覚特徴を統制しやすいが、効果はシーンより小さいと見込まれる。運動を表す語の効果は、刺激が閾値付近のときに限られていた（Pavan et al., 2013）。また語は運動の知識を含むので（Slivac et al., 2021）、再現課題にも知識による偏りが入りやすい。シーン版と同じ指標で比べれば、文脈の種類による効果の違いを示せる。
- **1e 順応による確認**（要検討）：ハエらしいシーンの上で曖昧な動きを見続けた後に、中立背景での PSE がずれるかを見る。見えが変わっていたなら、その見えに対する残効が生じるはずだという考えに基づく。動きのアニマシーで残効が生じるか自体が未確認なので、先にそれを確かめる必要がある。

### 3.4 実験2：環境・エピソード文脈（文脈依存の学習）

恐怖条件づけの研究では、文脈 A で学習した反応を文脈 B で消去しても、文脈 A に戻すと反応が復活する（文脈復帰、ABA デザイン；Bouton, 2002, 2004）。これをカテゴリ学習に置き換える。背景色（あるいは音）A の下ではフィードバックで「生き物」の境界をハエ側に学習させる。B の下では葉側に学習させる。その後、フィードバックなしで A、B、新しい文脈 C の PSE を測る。

注意点は2つ。文脈ごとの事前分布は条件次第でしか学習されない（Gekas et al., 2013）。またフィードバックで作った偏りは判断基準だけでも生じる（Morgan et al., 2012）。そのため実験1と同じ再現課題が欠かせない。

### 3.5 実験3：社会・感情的文脈

参加者を群に分け、試行の前に社会的な状況を述べた短い文を読ませるか（Schwarz et al., 2013 の方法）、「将来孤立する」という偽の予告を与え（Powers et al., 2014 の方法）、PSE の移動を測る。脅威による操作は既報で効果が出なかったため（Maij et al., 2019; Szymanek et al., 2025）、優先度は低い。被験者間なので実験1より多くの参加者が必要。

## 4. 予測と結果の読み方

実験1の結果を、四つの説明のどれに近いかで読む。主仮説は「見えの変化」で、残りの三つは、排除できるかを試す対立仮説である。

| 説明 | PSE の差（落ち葉 − ハエ） | 提示時間を短くすると | 再現した b | シーンが後の試行 | 教示で無関係と伝える（1b） |
| --- | --- | --- | --- | --- | --- |
| 見えの変化（主仮説、予測処理） | 正 | 差が大きくなる | シーンの向きに寄る | 効果が弱まる | 効果が残る |
| 推論的判断 | 正 | 差が大きくなる | 寄らない | 同じだけ効く | 効果が弱まる |
| 固定的な反応バイアス | 正 | 差は変わらない | 寄らない | 同じだけ効く | 効果が弱まる |
| 推測 | 小さい。主に漸近線がずれる | 漸近線のずれが増える | 寄らない | 同じだけ効く | 効果が弱まる |
| 文脈効果なし | 0 | — | 寄らない | — | — |

**表の読み方**

- 一つの列で四つすべてを分けられる指標はない。列を組み合わせて分ける。
- 「PSE の差」の列は、シーンの効果があることを確かめるだけで、説明の区別には使えない。
- 「提示時間」の列は、固定的な反応バイアスを他から分ける。
- 「再現」「シーンが後」「教示」の列は、見えの変化を他から分ける。推論的判断を排除できるのはこの三列だけである（2.2節）。
- 推測は、シーンのみの試行での回答の偏りと、心理測定関数の漸近線から大きさを見積もる。

**補助的な予測**

- 確信度：見えが変わったのなら、シーンの向きに答えた試行でも確信度は下がらない。迷ってシーンに合わせたのなら下がる。ただし確信度自体がシーンに影響されうるので、参考にとどめる。
- JND：モデルではシーンによって変わらない。シーンがある条件で小さくなれば、期待が感度を上げるという別の効果（de Lange et al., 2018）を示す。三つのシーン条件すべてで黒い背景より大きければ、背景があること自体の負荷を示す。
- 明瞭な両端：予測処理の立場では、b が 0 や 1 に近いとき、シーンに合わない動きの方が速く正確に答えられる。
- 狙いへの気づき：見えの変化なら、狙いを推測したかどうかと無関係に生じる。反応バイアスなら、推測した人で大きい。

**予想と、どの結果になっても言えること**

PSE がシーンで動く可能性は、先行研究から見て高い。再現まで寄るかどうかは分からない。期待や報酬の操作は判断だけを動かし、再現は動かさなかったという報告がある（Sánchez-Fuenzalida et al., 2023）。一方で、シーンが物体の見えの鮮明さを変えるという報告もある（Rossel et al., 2022）。

結果は一つの説明にきれいに当てはまるとは限らない。そのため、PSE の移動のうち再現にも現れる割合（3.2節の「知覚の寄与の指標」）で程度を報告する。

- 再現も寄った場合：シーン文脈が、動きからのアニマシーの見えを変えると主張できる。文脈による知覚の操作という目的に沿う結果で、錯視への拡張の根拠になる。
- 判断だけが動いた場合：「シーンが変えるのはアニマシーの判断であって、見えではない」という結論になる。アニマシーは知覚か推論かという論争（第1章 G）に対して、推論説を支持する定量的な証拠になる。

## 5. 統制・交絡と対策

シーンをはっきり見せる設計なので、最も危ういのは要求特性（実験の狙いに合わせて答えること）と、シーン画像そのものの低次特徴である。

| 交絡 | 対策 | 根拠 |
| --- | --- | --- |
| 要求特性・狙いの推測 | 背景を別の記憶課題として扱う。シーンと b を無相関にする。落ち葉やハエという言葉を使わない。実験後の聞き取りと、気づきの有無で分けた解析 | Firestone & Scholl (2016); Szymanek et al. (2026) |
| 固定的な反応バイアス | 提示時間（σ）の操作 | Morgan et al. (2012); 2.1節 |
| 推測 | シーンのみの試行。心理測定関数の漸近線をシーンごとに推定 | Hollingworth & Henderson (1998) |
| 推論的判断 | 課題の事後指定＋再現課題。シーンが後の試行。教示への抵抗（1b） | Sánchez-Fuenzalida et al. (2023); Tal et al. (2024); Scholl & Gao (2013) |
| シーン画像の低次特徴（明るさ、コントラストなど） | 画像間で輝度・コントラスト・空間周波数をそろえる。位相スクランブル画像を中立条件にする。予備Cで点の見えやすさを確認。各カテゴリー12枚を使う | Munneke et al. (2013); Lauer et al. (2018) |
| シーン内の物体と点の空間的な関係 | 点が動く範囲の近くに目立つ物体を置かない。細部を落とした画像にする | Tremoulet & Feldman (2006); Parovel et al. (2018) |
| 重力・大きさの不整合 | 構図と縮尺をそろえ、一方のカテゴリーだけで物理的に不自然にならないようにする | Biederman et al. (1982) |
| 背景があること自体の注意負荷 | 落ち葉・ハエのシーンを、黒い背景ではなく中立のシーンと比べる | Schultz & Bülthoff (2013) の二次課題条件 |
| 系列依存 | 試行順を無作為にする。前の試行の b・シーン・回答を共変量にする | Manassi & Whitney (2024) |
| 再現がカテゴリーの記憶に引かれる | 再現の試行では生物／無生物の判断を求めない。比較用の点は中立背景に出す | 2.2節 |
| 逆向きの観察者（約1割） | 除外基準を事前登録。別に解析した結果も報告する | Schultz & Bülthoff (2013) |
| 視線の動き | 中央を見続けるよう教示。視線計測があれば監視する。先行研究では、固視を強制しても判断の変化はわずかに小さくなるだけだった | Schultz & Bülthoff (2013) |
| 応答キーの割り当て | キーの配置を参加者間で入れ替える | Linares et al. (2019) |

## 6. 次のステップと要決定事項

最初の四項目は設計を左右する判断で、予備実験の前に決めたい。残りは作業項目である。

- [ ] 「意図的に」を「実験者が文脈を与える」と読んだが、それでよいか。参加者自身が見え方を切り替える意味なら、設計は別物になる
- [ ] 実験1を2回のセッション（計約113分）で行うか、条件を削って1回に収めるか。削る場合の優先順位は3.2節に記した
- [ ] シーンの構図をどうするか。見下ろす構図に統一する案と、横から見た構図を使う案がある。点の動きの重力方向との整合に関わる
- [ ] 実験室で行うか、オンラインで行うか。動く刺激の時間精度と、画面の明るさの統制が要るので、主実験は実験室が望ましい。視線計測装置が使えるかも確認する
- [ ] Schultz & Bülthoff (2013) の式で刺激を実装し、落ち葉らしい動きに下向きの成分があるかを確認する
- [ ] 再現課題（b をその場で変えられる比較用の点）を実装する
- [ ] シーン画像の候補を集め、輝度などをそろえ、位相スクランブル版を作る。画像の利用条件も確認する
- [ ] 予備実験 A・B・C（3.1節）を実施する
- [ ] 予備実験の値でシミュレーションを行い、実験1の人数と試行数を決める
- [ ] 空白地帯の確認のため、Wheatley et al. (2007) と Schultz & Bülthoff (2013) を引用した論文を系統的に調べる
- [ ] 事前登録（第4章の予測、除外基準、解析計画）の草案を作る

## 7. 参考文献

本文で引用した文献をすべて挙げる。前半は前の版からの文献、後半はこの版で加えた文献である。†を付けたものは、書誌情報を原典で照合していない。引用する前に確認が要る。

- Chalk, M., Seitz, A. R., & Seriès, P. (2010). [Rapidly learned stimulus expectations alter perception of motion](https://core.ac.uk/download/28962499.pdf). *Journal of Vision, 10*(8), 2.
- Chandler-Mather, N., Welsh, T., Sparks, S., & Kritikos, A. (2020). [Biological motion and animacy belief induce similar effects on involuntary shifts of attention](https://link.springer.com/10.3758/s13414-019-01843-z). *Attention, Perception, & Psychophysics, 82*, 1099–1111.
- de Lange, F. P., Heilbron, M., & Kok, P. (2018). [How do expectations shape perception?](https://discovery.ucl.ac.uk/10056291/) *Trends in Cognitive Sciences, 22*(9), 764–779.
- Firestone, C., & Scholl, B. J. (2016). [Cognition does not affect perception: Evaluating the evidence for “top-down” effects](https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/cognition-does-not-affect-perception-evaluating-the-evidence-for-topdown-effects/920E2AE74C642DD3CB3FA8160EA1D84A). *Behavioral and Brain Sciences, 39*, e229.
- García-Pérez, M. A., & Alcalá-Quintana, R. (2013). [Shifts of the psychometric function: Distinguishing bias from perceptual effects](https://docta.ucm.es/entities/publication/a0a0e6b3-3532-4846-a3db-7f948bde97bd/full). *Quarterly Journal of Experimental Psychology, 66*.
- Gekas, N., Chalk, M., Seitz, A. R., & Seriès, P. (2013). [Complexity and specificity of experimentally-induced expectations in motion perception](https://nottingham-repository.worktribe.com/output/4745868/complexity-and-specificity-of-experimentally-induced-expectations-in-motion-perception). *Journal of Vision, 13*(4), 8.
- Hackel, L. M., Looser, C. E., & Van Bavel, J. J. (2014). [Group membership alters the threshold for mind perception](https://spsp.org/news-center/character-context-blog/group-membership-shapes-mind-perception). *Journal of Experimental Social Psychology, 52*, 15–23.
- Jogan, M., & Stocker, A. A. (2014). [A new two-alternative forced choice method for the unbiased characterization of perceptual bias and discriminability](https://www.sas.upenn.edu/~astocker/lab/publications-files/journals/JOV2014/Jogan_Stocker2014a.html). *Journal of Vision, 14*(3), 20.
- Linares, D., Aguilar-Lleyda, D., & López-Moliner, J. (2019). [Decoupling sensory from decisional choice biases in perceptual decision making](https://elifesciences.org/articles/43994). *eLife, 8*, e43994.
- Maij, D. L. R., van Schie, H. T., & van Elk, M. (2019). [The boundary conditions of the hypersensitive agency detection device](https://dare.uva.nl/id/aa4a7834-585c-47f6-b479-0d133bff8d6b). *Religion, Brain & Behavior, 9*(1), 23–51.
- Meteyard, L., Bahrami, B., & Vigliocco, G. (2007). [Motion detection and motion verbs: Language affects low-level visual perception](https://centaur.reading.ac.uk/17124/). *Psychological Science, 18*(11), 1007–1013.
- Morgan, M., Dillenburger, B., Raphael, S., & Solomon, J. A. (2012). [Observers can voluntarily shift their psychometric functions without losing sensitivity](https://pmc.ncbi.nlm.nih.gov/articles/PMC3264850). *Attention, Perception, & Psychophysics, 74*(1), 185–193.
- Parovel, G., & Guidi, S. (2020). [Speed overestimation of the moving away object in the intentional reaction causal effect](https://usiena-air.unisi.it/retrieve/e0feeaa9-5049-44d2-e053-6605fe0a8db0/Parovel%2c%20Guidi%2c%202020%20i-perception.pdf). *i-Perception, 11*(6), 1–19.
- Parovel, G., Guidi, S., & Kreß, K. (2018). [Different contexts change the impression of animacy](https://usiena-air.unisi.it/handle/11365/1028195). *Attention, Perception, & Psychophysics, 80*(2), 553–563.
- Pavan, A., Skujevskis, M., & Baggio, G. (2013). [Motion words selectively modulate direction discrimination sensitivity for threshold motion](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3622040/). *Frontiers in Human Neuroscience, 7*, 134.
- Powers, K. E., Worsham, A. L., Freeman, J. B., Wheatley, T., & Heatherton, T. F. (2014). [Social connection modulates perceptions of animacy](https://pmc.ncbi.nlm.nih.gov/articles/PMC4192003). *Psychological Science, 25*(10), 1943–1948.
- Rossel, P., Peyrin, C., Roux-Sibilon, A., & Kauffmann, L. (2022). [It makes sense, so I see it better! Contextual information about the visual environment increases its perceived sharpness](https://research.dial.uclouvain.be/handle/2078.5/105982). *Journal of Experimental Psychology: Human Perception and Performance, 48*(4), 331–350.
- Sánchez-Fuenzalida, N., van Gaal, S., Fleming, S. M., Haaf, J. M., & Fahrenfort, J. J. (2023). [Predictions and rewards affect decision-making but not subjective experience](https://pmc.ncbi.nlm.nih.gov/articles/PMC10622870). *PNAS, 120*(44), e2220749120.
- Schultz, J., & Bülthoff, H. H. (2013). [Parametric animacy percept evoked by a single moving dot mimicking natural stimuli](https://jov.arvojournals.org/article.aspx?articleid=2121424). *Journal of Vision, 13*(4), 15.
- Schultz, J., & Bülthoff, H. H. (2019). [Perceiving animacy purely from visual motion cues involves intraparietal sulcus](https://is.mpg.de/publications/item_3051980). *NeuroImage, 197*, 120–132.
- Slivac, K., Hervais-Adelman, A., Hagoort, P., & Flecken, M. (2021). [Linguistic labels cue biological motion perception and misperception](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8390742/). *Scientific Reports, 11*.
- Sotiropoulos, G., Seitz, A. R., & Seriès, P. (2011). [Changing expectations about speed alters perceived motion direction](https://homepages.inf.ed.ac.uk/pseries/pdfs/SotiropoulosCB.pdf). *Current Biology, 21*(21), R883–R884.
- Szymanek, P., Nenadalová, J., & Van Leeuwen, N. (2025). [Revisiting feeling of threat and agency detection: A preregistered virtual reality study](https://www.phil.muni.cz/en/research/publishing-and-editorial-activities-of-the-faculty/overview-of-publishing-and-scientific-activities/2463578). *Psychology of Religion and Spirituality*.
- Szymanek, P., Senderecka, M., & Hohol, M. (2026). [I see moving people: Expectations drive detection of biological motion in noisy point-light displays](https://mcll.uj.edu.pl/wp-content/uploads/2026/01/Szymanek-Senderecka-Hohol_2026_PBR.pdf). *Psychonomic Bulletin & Review, 33*, 51.
- Tremoulet, P. D., & Feldman, J. (2006). [The influence of spatial context and the role of intentionality in the interpretation of animacy from motion](https://works.bepress.com/patrice-tremoulet/2). *Perception & Psychophysics, 68*(6), 1047–1058.
- Wheatley, T., Milleville, S. C., & Martin, A. (2007). [Understanding animate agents: Distinct roles for the social network and mirror system](https://www.psychologicalscience.org/journals/psychological-science/j.1467-9280.2007.01923.x/). *Psychological Science, 18*(6), 469–474.
- Witt, J. K., Taylor, J. E. T., Sugovic, M., & Wixted, J. T. (2015). [Signal detection measures cannot distinguish perceptual biases from response biases](https://amplab.colostate.edu/reprints/Witt_etal_SDT.pdf). *Perception, 44*, 289–300.
- Yon, D., Zainzinger, V., de Lange, F. P., Eimer, M., & Press, C. (2021). [Action biases perceptual decisions toward expected outcomes](https://research.gold.ac.uk/id/eprint/28364). *Journal of Experimental Psychology: General, 150*(6), 1225–1236.

**この版で加えた文献**

- Altmann, G. T. M., & Kamide, Y. (1999). Incremental interpretation at verbs: Restricting the domain of subsequent reference. *Cognition, 73*, 247–264.
- Ames, D. L., Honey, C. J., Chow, M. A., Todorov, A., & Hasson, U. (2015). Contextual alignment of cognitive and neural dynamics. *Journal of Cognitive Neuroscience, 27*(4), 655–664.
- Biederman, I. (1972). Perceiving real-world scenes. *Science, 177*(4043), 77–80.
- Biederman, I., Mezzanotte, R. J., & Rabinowitz, J. C. (1982). [Scene perception: Detecting and judging objects undergoing relational violations](https://www.cs.princeton.edu/courses/archive/spring08/cos598B/Readings/Biederman1982.pdf). *Cognitive Psychology, 14*, 143–177.
- Bouton, M. E. (2002). Context, ambiguity, and unlearning: Sources of relapse after behavioral extinction. *Biological Psychiatry, 52*, 976–986.
- Bouton, M. E. (2004). Context and behavioral processes in extinction. *Learning & Memory, 11*, 485–494.
- Brandman, T., & Peelen, M. V. (2017). [Interaction between scene and object processing revealed by human fMRI and MEG decoding](https://pmc.ncbi.nlm.nih.gov/articles/PMC6596648). *Journal of Neuroscience, 37*(32), 7700–7710.
- Davenport, J. L., & Potter, M. C. (2004). Scene consistency in object and background perception. *Psychological Science, 15*, 559–564.
- Dirix, N., Brysbaert, M., & Duyck, W. (2019). How well do word recognition measures correlate? Effects of language context and repeated presentations. *Behavior Research Methods, 51*, 2800–2816.
- Eckstein, M. P., Koehler, K., Welbourne, L. E., & Akbas, E. (2017). Humans, but not deep neural networks, often miss giant targets in scenes. *Current Biology, 27*, 2827–2832.†
- Gelman, R., Durgin, F. H., & Kaufman, L. (1995). [Distinguishing between animates and inanimates: Not by motion alone](https://core.ac.uk/download/76222745.pdf). In D. Sperber, D. Premack, & A. J. Premack (Eds.), *Causal cognition: A multidisciplinary debate* (pp. 151–184). Oxford University Press.
- Godden, D. R., & Baddeley, A. D. (1975). Context-dependent memory in two natural environments: On land and underwater. *British Journal of Psychology, 66*, 325–331.†
- Hasson, U., Yang, E., Vallines, I., Heeger, D. J., & Rubin, N. (2008). A hierarchy of temporal receptive windows in human cortex. *Journal of Neuroscience, 28*(10), 2539–2550.
- Heald, J. B., Lengyel, M., & Wolpert, D. M. (2023). Contextual inference in learning and memory. *Trends in Cognitive Sciences, 27*(1), 43–64.
- Henderson, J. M., & Hollingworth, A. (1999). High-level scene perception. *Annual Review of Psychology, 50*, 243–271.
- Hollingworth, A., & Henderson, J. M. (1998). [Does consistent scene context facilitate object perception?](https://typeset.io/pdf/does-consistent-scene-context-facilitate-object-perception-3dco44zvsv.pdf) *Journal of Experimental Psychology: General, 127*(4), 398–415.
- Joubert, O. R., Fize, D., Rousselet, G. A., & Fabre-Thorpe, M. (2008). [Early interference of context congruence on object processing in rapid visual categorization of natural scenes](https://hal-univ-tlse3.archives-ouvertes.fr/CERCO/hal-00335901). *Journal of Vision, 8*(13), 11.
- Lauer, T., Cornelissen, T. H. W., Draschkow, D., Willenbockel, V., & Võ, M. L.-H. (2018). [The role of scene summary statistics in object recognition](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6168578/). *Scientific Reports, 8*, 14666.
- Manassi, M., & Whitney, D. (2024). Continuity fields enhance visual perception through positive serial dependence. *Nature Reviews Psychology, 3*, 352–366.†
- Munneke, J., Brentari, V., & Peelen, M. V. (2013). [The influence of scene context on object recognition is independent of attentional focus](https://www.frontiersin.org/articles/10.3389/fpsyg.2013.00552/full). *Frontiers in Psychology, 4*, 552.
- Oliva, A., & Torralba, A. (2007). [The role of context in object recognition](https://people.csail.mit.edu/torralba/publications/reviewPapers/TrendsInCog.pdf). *Trends in Cognitive Sciences, 11*(12), 520–527.
- Palmer, S. E. (1975). [The effects of contextual scenes on the identification of objects](https://link.springer.com/article/10.3758/BF03197524). *Memory & Cognition, 3*, 519–526.
- Parovel, G. (2023). [Perceiving animacy from kinematics: Visual specification of life-likeness in simple geometric patterns](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10273680/). *Frontiers in Psychology, 14*, 1167809.
- Peelen, M. V., Berlot, E., & de Lange, F. P. (2024). [Predictive processing of scenes and objects](https://www.nature.com/articles/s44159-023-00254-0). *Nature Reviews Psychology, 3*, 13–26.
- Righart, R., & de Gelder, B. (2008). Recognition of facial expressions is influenced by emotional scene gist. *Cognitive, Affective, & Behavioral Neuroscience, 8*(3), 264–272.
- Scholl, B. J., & Gao, T. (2013). Perceiving animacy and intentionality: Visual processing or higher-level judgment? In M. D. Rutherford & V. A. Kuhlmeier (Eds.), *Social perception*. MIT Press.†
- Scholl, B. J., & Tremoulet, P. D. (2000). Perceptual causality and animacy. *Trends in Cognitive Sciences, 4*(8), 299–309.†
- Schwarz, K. A., Wieser, M. J., Gerdes, A. B. M., Mühlberger, A., & Pauli, P. (2013). Why are you looking like that? How the context influences evaluation and processing of human faces. *Social Cognitive and Affective Neuroscience, 8*(4), 438–445.†
- Spaak, E., Peelen, M. V., & de Lange, F. P. (2022). [Scene context impairs perception of semantically congruent objects](https://www.psychologicalscience.org/journals/psychological-science/09567976211032676/). *Psychological Science, 33*(2), 299–313.
- Tal, A., Sar-Shalom, M., Krawitz, T., Biderman, D., & Mudrik, L. (2024). [Awareness is needed for contextual effects in ambiguous object recognition](https://people1.socsci.tau.ac.il/mu/mudriklab/files/2024/02/1s2.0S0010945224000091main.pdf). *Cortex, 173*, 49–60.
- Tanenhaus, M. K., Spivey-Knowlton, M. J., Eberhard, K. M., & Sedivy, J. C. (1995). Integration of visual and linguistic information in spoken language comprehension. *Science, 268*, 1632–1634.
- Thurman, S. M., & Lu, H. (2016). [A comparison of form processing involved in the perception of biological and nonbiological movements](https://cvl.psych.ucla.edu/wp-content/uploads/sites/162/2021/03/A63.Thurman_Lu.JOV_.2016.pdf). *Journal of Vision, 16*(1), 1.
- Torralba, A. (2003). Contextual priming for object detection. *International Journal of Computer Vision, 53*(2), 153–167.
- van Buren, B., & Scholl, B. J. (2025). The ‘Blindfold Test’: Helping to decide whether an effect reflects visual processing or higher-level judgment. *Attention, Perception, & Psychophysics, 87*(2), 445–457.
- Wischnewski, M., & Peelen, M. V. (2021). [Causal neural mechanisms of context-based object recognition](https://elifesciences.org/articles/69736). *eLife, 10*, e69736.
- Wolfe, J. M., Võ, M. L.-H., Evans, K. K., & Greene, M. R. (2011). Visual search in scenes involves selective and nonselective pathways. *Trends in Cognitive Sciences, 15*(2), 77–84.†
- Wurm, M. F., & Schubotz, R. I. (2017). [What’s she doing in the kitchen? Context helps when actions are hard to recognize](https://link.springer.com/content/pdf/10.3758/s13423-016-1108-4.pdf). *Psychonomic Bulletin & Review, 24*, 503–509.†

