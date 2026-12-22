/* =========================================================
   コース全体の設計データ（章・レッスン・分野）
   ---------------------------------------------------------
   - file があるレッスンだけが「公開済み」になります。
   - 章を作るたびに、ここに file を書き足します。
   - color は「路線カラー」（章ごとの色）です。
   ========================================================= */
window.COURSE = {
  title: "CCNA やさしい図解ラボ",
  exam: "CCNA 200-301 v2.0（2027年2月3日から実施）",

  /* 分野（クイズの正答率を分ける単位） */
  domains: {
    f:  { name: "ネットワークの基礎（土台）", short: "基礎" },
    d1: { name: "1.0 ネットワーク基盤と接続（25%）", short: "1.0 基盤と接続" },
    d2: { name: "2.0 スイッチングとネットワークアクセス（25%）", short: "2.0 スイッチング" },
    d3: { name: "3.0 IPルーティング（20%）", short: "3.0 ルーティング" },
    d4: { name: "4.0 ネットワークサービスとセキュリティ（20%）", short: "4.0 サービス/セキュリティ" },
    d5: { name: "5.0 AIとネットワーク運用・管理（10%）", short: "5.0 AI/運用" }
  },

  chapters: [
    {
      no: 1, id: "ch01", color: "#e0533d", title: "ネットワークのはじまり",
      desc: "ネットワークの全体像、機器の役割、OSI参照モデル、ケーブル、TCPとUDP、はじめてのコマンド操作。",
      quizFile: "data/quiz/ch01.js",
      test: "chapters/ch01/test.html",
      lessons: [
        { id: "1-1", title: "ネットワークって何？", file: "chapters/ch01/lesson01.html", min: 15 },
        { id: "1-2", title: "ネットワーク機器の役割", file: "chapters/ch01/lesson02.html", min: 20 },
        { id: "1-3", title: "OSI参照モデルとTCP/IPモデル", file: "chapters/ch01/lesson03.html", min: 20 },
        { id: "1-4", title: "カプセル化 ― データの包み方", file: "chapters/ch01/lesson04.html", min: 15 },
        { id: "1-5", title: "ケーブルとインターフェース", file: "chapters/ch01/lesson05.html", min: 20 },
        { id: "1-6", title: "つなぎ方の形（トポロジー）", file: "chapters/ch01/lesson06.html", min: 15 },
        { id: "1-7", title: "TCPとUDP ― 届け方の2つの流儀", file: "chapters/ch01/lesson07.html", min: 20 },
        { id: "1-8", title: "はじめてのCLI（コマンド操作）", file: "chapters/ch01/lesson08.html", min: 20 }
      ]
    },
    {
      no: 2, id: "ch02", color: "#f0a500", title: "IPアドレスとサブネット",
      desc: "2進数、IPv4、サブネット計算、IPv6とEUI-64。",
      quizFile: "data/quiz/ch02.js",
      test: "chapters/ch02/test.html",
      lessons: [
        { id: "2-1", title: "2進数入門", file: "chapters/ch02/lesson01.html", min: 20 },
        { id: "2-2", title: "IPv4アドレスのしくみ", file: "chapters/ch02/lesson02.html", min: 20 },
        { id: "2-3", title: "プライベートアドレスとパブリックアドレス", file: "chapters/ch02/lesson03.html", min: 15 },
        { id: "2-4", title: "サブネットマスクとプレフィックス", file: "chapters/ch02/lesson04.html", min: 20 },
        { id: "2-5", title: "サブネット計算ドリル①", file: "chapters/ch02/lesson05.html", min: 20 },
        { id: "2-6", title: "サブネット計算ドリル②", file: "chapters/ch02/lesson06.html", min: 20 },
        { id: "2-7", title: "IPv6の基礎", file: "chapters/ch02/lesson07.html", min: 20 },
        { id: "2-8", title: "IPv6アドレスの種類とEUI-64", file: "chapters/ch02/lesson08.html", min: 20 },
        { id: "2-9", title: "CLI：インターフェースにIPを設定する", file: "chapters/ch02/lesson09.html", min: 20 }
      ]
    },
    {
      no: 3, id: "ch03", color: "#2e9e6b", title: "スイッチ・無線・仮想化の基礎",
      desc: "MACアドレス学習、ARP、無線LAN、仮想化、パソコン側の接続確認。",
      quizFile: "data/quiz/ch03.js",
      test: "chapters/ch03/test.html",
      lessons: [
        { id: "3-1", title: "スイッチのしくみ（MACアドレス学習）", file: "chapters/ch03/lesson01.html", min: 20 },
        { id: "3-2", title: "ARP ― 宛先のMACアドレスを調べる", file: "chapters/ch03/lesson02.html", min: 20 },
        { id: "3-3", title: "無線LANの基礎（帯域とチャネル）", file: "chapters/ch03/lesson03.html", min: 20 },
        { id: "3-4", title: "無線の電波の性質と干渉", file: "chapters/ch03/lesson04.html", min: 20 },
        { id: "3-5", title: "仮想化（VM・ハイパーバイザー・コンテナ）", file: "chapters/ch03/lesson05.html", min: 15 },
        { id: "3-6", title: "PCの接続トラブルを調べる（Windows/Mac/Linux）", file: "chapters/ch03/lesson06.html", min: 20 }
      ]
    },
    {
      no: 4, id: "ch04", color: "#1e88c8", title: "スイッチをつなぐ",
      desc: "VLAN、トランク、EtherChannel、SVI、端末ごとのポート設定、CDP/LLDP。",
      quizFile: "data/quiz/ch04.js",
      test: "chapters/ch04/test.html",
      lessons: [
        { id: "4-1", title: "VLAN ― 1台のスイッチを分ける", file: "chapters/ch04/lesson01.html", min: 20 },
        { id: "4-2", title: "トランク（802.1Q）", file: "chapters/ch04/lesson02.html", min: 20 },
        { id: "4-3", title: "SVIとVLAN間の通信", file: "chapters/ch04/lesson03.html", min: 20 },
        { id: "4-4", title: "EtherChannelとLACP", file: "chapters/ch04/lesson04.html", min: 20 },
        { id: "4-5", title: "端末に合わせたポート設定（PoE・IP電話・AP）", file: "chapters/ch04/lesson05.html", min: 20 },
        { id: "4-6", title: "CDPとLLDPで構成図を確かめる", file: "chapters/ch04/lesson06.html", min: 15 }
      ]
    },
    {
      no: 5, id: "ch05", color: "#8e5bd6", title: "STPとトラブル調査",
      desc: "ループ防止のRapid PVST+、ガード機能、showコマンド・ping・tracerouteによる調査。",
      quizFile: "data/quiz/ch05.js",
      test: "chapters/ch05/test.html",
      lessons: [
        { id: "5-1", title: "ループとSTPの考え方", file: "chapters/ch05/lesson01.html", min: 20 },
        { id: "5-2", title: "Rapid PVST+（ルートブリッジとポートの役割）", file: "chapters/ch05/lesson02.html", min: 20 },
        { id: "5-3", title: "PortFastと各種ガード機能", file: "chapters/ch05/lesson03.html", min: 20 },
        { id: "5-4", title: "show・ping・tracerouteで原因を探す", file: "chapters/ch05/lesson04.html", min: 20 },
        { id: "5-5", title: "ログとパケットキャプチャの読み方", file: "chapters/ch05/lesson05.html", min: 20 }
      ]
    },
    {
      no: 6, id: "ch06", color: "#d94f8a", title: "ルーティングの基本",
      desc: "ルーティングテーブルの読み方、スタティックルート（IPv4/IPv6）。ここからPacket Tracer演習。",
      quizFile: "data/quiz/ch06.js",
      test: "chapters/ch06/test.html",
      lessons: [
        { id: "6-1", title: "ルーティングとは", file: "chapters/ch06/lesson01.html", min: 15 },
        { id: "6-2", title: "ルーティングテーブルの読み方", file: "chapters/ch06/lesson02.html", min: 20 },
        { id: "6-3", title: "転送先の選び方（最長一致・AD・メトリック）", file: "chapters/ch06/lesson03.html", min: 20 },
        { id: "6-4", title: "スタティックルート（IPv4）", file: "chapters/ch06/lesson04.html", min: 20 },
        { id: "6-5", title: "スタティックルート（IPv6）とフローティング", file: "chapters/ch06/lesson05.html", min: 20 },
        { id: "6-6", title: "Packet Tracer演習：静的ルーティング", file: "chapters/ch06/lesson06.html", min: 30 }
      ]
    },
    {
      no: 7, id: "ch07", color: "#0f9e9e", title: "OSPFと冗長化",
      desc: "単一エリアOSPFv2/OSPFv3、DR/BDR、HSRP・VRRP。",
      quizFile: "data/quiz/ch07.js",
      test: "chapters/ch07/test.html",
      lessons: [
        { id: "7-1", title: "OSPFの考え方", file: "chapters/ch07/lesson01.html", min: 20 },
        { id: "7-2", title: "ネイバーと隣接関係", file: "chapters/ch07/lesson02.html", min: 20 },
        { id: "7-3", title: "DR/BDRとルーターID", file: "chapters/ch07/lesson03.html", min: 20 },
        { id: "7-4", title: "OSPFv3（IPv6用）", file: "chapters/ch07/lesson04.html", min: 15 },
        { id: "7-5", title: "HSRPとVRRP", file: "chapters/ch07/lesson05.html", min: 20 },
        { id: "7-6", title: "Packet Tracer演習：OSPF", file: "chapters/ch07/lesson06.html", min: 30 }
      ]
    },
    {
      no: 8, id: "ch08", color: "#b7791f", title: "ネットワークサービス",
      desc: "DHCP、DNSレコード、NAT/PAT、SFTP/SCP、Syslog、SNMP。",
      quizFile: "data/quiz/ch08.js",
      test: "chapters/ch08/test.html",
      lessons: [
        { id: "8-1", title: "DHCP（サーバー・クライアント・リレー）", file: "chapters/ch08/lesson01.html", min: 20 },
        { id: "8-2", title: "DNSとレコードの種類", file: "chapters/ch08/lesson02.html", min: 20 },
        { id: "8-3", title: "NATとPAT", file: "chapters/ch08/lesson03.html", min: 20 },
        { id: "8-4", title: "SFTP/SCPで設定ファイルを扱う", file: "chapters/ch08/lesson04.html", min: 15 },
        { id: "8-5", title: "Syslogとログの重要度", file: "chapters/ch08/lesson05.html", min: 15 },
        { id: "8-6", title: "SNMP", file: "chapters/ch08/lesson06.html", min: 20 },
        { id: "8-7", title: "Packet Tracer演習：DHCPとNAT", file: "chapters/ch08/lesson07.html", min: 30 }
      ]
    },
    {
      no: 9, id: "ch09", color: "#3d5a80", title: "セキュリティ",
      desc: "ローカルユーザーとAAA、VPN、ACL、スイッチのセキュリティ機能。",
      quizFile: "data/quiz/ch09.js",
      test: "chapters/ch09/test.html",
      lessons: [
        { id: "9-1", title: "ユーザー認証とAAA（TACACS+/RADIUS）", file: "chapters/ch09/lesson01.html", min: 20 },
        { id: "9-2", title: "VPN（IPsec）", file: "chapters/ch09/lesson02.html", min: 15 },
        { id: "9-3", title: "ACL①（標準ACL）", file: "chapters/ch09/lesson03.html", min: 20 },
        { id: "9-4", title: "ACL②（拡張ACL・名前付きACL）", file: "chapters/ch09/lesson04.html", min: 20 },
        { id: "9-5", title: "スイッチのセキュリティ①（ポートセキュリティ・ストーム制御）", file: "chapters/ch09/lesson05.html", min: 20 },
        { id: "9-6", title: "スイッチのセキュリティ②（DHCPスヌーピング・DAI・RAガード）", file: "chapters/ch09/lesson06.html", min: 20 },
        { id: "9-7", title: "Packet Tracer演習：ACL", file: "chapters/ch09/lesson07.html", min: 35 }
      ]
    },
    {
      no: 10, id: "ch10", color: "#6b8e23", title: "運用管理とAI",
      desc: "管理方式の違い、Ansible、AIエージェント、生成AIへの指示の出し方。",
      quizFile: "data/quiz/ch10.js",
      test: "chapters/ch10/test.html",
      lessons: [
        { id: "10-1", title: "ネットワーク管理の方式（機器・クラウド・コントローラー・IaC）", file: "chapters/ch10/lesson01.html", min: 20 },
        { id: "10-2", title: "Ansibleでコマンドを実行する", file: "chapters/ch10/lesson02.html", min: 20 },
        { id: "10-3", title: "AIエージェントとネットワーク運用", file: "chapters/ch10/lesson03.html", min: 15 },
        { id: "10-4", title: "生成AIへの指示（プロンプト）の組み立て方", file: "chapters/ch10/lesson04.html", min: 20 }
      ]
    },
    {
      no: 11, id: "ch11", color: "#a23b3b", title: "障害対応と総仕上げ",
      desc: "障害対応の進め方、出力を読んで原因を見つけるドリル、壊れた構成を直す演習。終わったら模擬試験へ。",
      quizFile: "data/quiz/ch11.js",
      lessons: [
        { id: "11-1", title: "障害対応の進め方", file: "chapters/ch11/lesson01.html", min: 20 },
        { id: "11-2", title: "障害ドリル① PCとスイッチ", file: "chapters/ch11/lesson02.html", min: 25 },
        { id: "11-3", title: "障害ドリル② ルーターとサービス", file: "chapters/ch11/lesson03.html", min: 25 },
        { id: "11-4", title: "Packet Tracer演習：壊れた構成を直す", file: "chapters/ch11/lesson04.html", min: 45 }
      ]
    }
  ]
};
