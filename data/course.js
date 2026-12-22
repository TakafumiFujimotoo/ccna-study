/* =========================================================
   コース全体の設計データ（章・レッスン・分野）
   ---------------------------------------------------------
   - file があるレッスンだけが「公開済み」になります。
   - 章を作るたびに、ここに file を書き足します。
   - fig は図カードの絵の名前（brand/zupen.js の F にあるもの）です。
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
      no: 1, id: "ch01", title: "ネットワークのはじまり",
      desc: "ネットワークの全体像、機器の役割、OSI参照モデル、ケーブル、TCPとUDP、はじめてのコマンド操作。",
      quizFile: "data/quiz/ch01.js",
      test: "chapters/ch01/test.html",
      lessons: [
        { id: "1-1", fig: "net", short: "ネットワークって何？", title: "ネットワークって何？", file: "chapters/ch01/lesson01.html", min: 15 },
        { id: "1-2", fig: "router", short: "機器の役割", title: "ネットワーク機器の役割", file: "chapters/ch01/lesson02.html", min: 20 },
        { id: "1-3", fig: "layers", short: "OSIとTCP/IP", title: "OSI参照モデルとTCP/IPモデル", file: "chapters/ch01/lesson03.html", min: 20 },
        { id: "1-4", fig: "nest", title: "カプセル化 ― データの包み方", file: "chapters/ch01/lesson04.html", min: 15 },
        { id: "1-5", fig: "plug", short: "ケーブル", title: "ケーブルとインターフェース", file: "chapters/ch01/lesson05.html", min: 20 },
        { id: "1-6", fig: "star", short: "トポロジー", title: "つなぎ方の形（トポロジー）", file: "chapters/ch01/lesson06.html", min: 15 },
        { id: "1-7", fig: "ways", title: "TCPとUDP ― 届け方の2つの流儀", file: "chapters/ch01/lesson07.html", min: 20 },
        { id: "1-8", fig: "term", short: "はじめてのCLI", title: "はじめてのCLI（コマンド操作）", file: "chapters/ch01/lesson08.html", min: 20 }
      ]
    },
    {
      no: 2, id: "ch02", title: "IPアドレスとサブネット",
      desc: "2進数、IPv4、サブネット計算、IPv6とEUI-64。",
      quizFile: "data/quiz/ch02.js",
      test: "chapters/ch02/test.html",
      lessons: [
        { id: "2-1", fig: "bin", title: "2進数入門", file: "chapters/ch02/lesson01.html", min: 20 },
        { id: "2-2", fig: "tag", short: "IPv4アドレス", title: "IPv4アドレスのしくみ", file: "chapters/ch02/lesson02.html", min: 20 },
        { id: "2-3", fig: "house", short: "プライベートと公開", title: "プライベートアドレスとパブリックアドレス", file: "chapters/ch02/lesson03.html", min: 15 },
        { id: "2-4", fig: "mask", short: "サブネットマスク", title: "サブネットマスクとプレフィックス", file: "chapters/ch02/lesson04.html", min: 20 },
        { id: "2-5", fig: "drill", short: "計算ドリル①", title: "サブネット計算ドリル①", file: "chapters/ch02/lesson05.html", min: 20 },
        { id: "2-6", fig: "drill", short: "計算ドリル②", title: "サブネット計算ドリル②", file: "chapters/ch02/lesson06.html", min: 20 },
        { id: "2-7", fig: "six", title: "IPv6の基礎", file: "chapters/ch02/lesson07.html", min: 20 },
        { id: "2-8", fig: "link", short: "IPv6の種類", title: "IPv6アドレスの種類とEUI-64", file: "chapters/ch02/lesson08.html", min: 20 },
        { id: "2-9", fig: "term", short: "IPを設定する", title: "CLI：インターフェースにIPを設定する", file: "chapters/ch02/lesson09.html", min: 20 }
      ]
    },
    {
      no: 3, id: "ch03", title: "スイッチ・無線・仮想化の基礎",
      desc: "MACアドレス学習、ARP、無線LAN、仮想化、パソコン側の接続確認。",
      quizFile: "data/quiz/ch03.js",
      test: "chapters/ch03/test.html",
      lessons: [
        { id: "3-1", fig: "sw", short: "スイッチのしくみ", title: "スイッチのしくみ（MACアドレス学習）", file: "chapters/ch03/lesson01.html", min: 20 },
        { id: "3-2", fig: "ask", title: "ARP ― 宛先のMACアドレスを調べる", file: "chapters/ch03/lesson02.html", min: 20 },
        { id: "3-3", fig: "wifi", title: "無線LANの基礎（帯域とチャネル）", file: "chapters/ch03/lesson03.html", min: 20 },
        { id: "3-4", fig: "wave", short: "電波と干渉", title: "無線の電波の性質と干渉", file: "chapters/ch03/lesson04.html", min: 20 },
        { id: "3-5", fig: "vm", title: "仮想化（VM・ハイパーバイザー・コンテナ）", file: "chapters/ch03/lesson05.html", min: 15 },
        { id: "3-6", fig: "pcfix", short: "PCの接続トラブル", title: "PCの接続トラブルを調べる（Windows/Mac/Linux）", file: "chapters/ch03/lesson06.html", min: 20 }
      ]
    },
    {
      no: 4, id: "ch04", title: "スイッチをつなぐ",
      desc: "VLAN、トランク、EtherChannel、SVI、端末ごとのポート設定、CDP/LLDP。",
      quizFile: "data/quiz/ch04.js",
      test: "chapters/ch04/test.html",
      lessons: [
        { id: "4-1", fig: "vlan", title: "VLAN ― 1台のスイッチを分ける", file: "chapters/ch04/lesson01.html", min: 20 },
        { id: "4-2", fig: "trunk", title: "トランク（802.1Q）", file: "chapters/ch04/lesson02.html", min: 20 },
        { id: "4-3", fig: "three", short: "SVIとVLAN間通信", title: "SVIとVLAN間の通信", file: "chapters/ch04/lesson03.html", min: 20 },
        { id: "4-4", fig: "bundle", short: "EtherChannel", title: "EtherChannelとLACP", file: "chapters/ch04/lesson04.html", min: 20 },
        { id: "4-5", fig: "bolt", short: "端末用のポート設定", title: "端末に合わせたポート設定（PoE・IP電話・AP）", file: "chapters/ch04/lesson05.html", min: 20 },
        { id: "4-6", fig: "map", short: "CDPとLLDP", title: "CDPとLLDPで構成図を確かめる", file: "chapters/ch04/lesson06.html", min: 15 }
      ]
    },
    {
      no: 5, id: "ch05", title: "STPとトラブル調査",
      desc: "ループ防止のRapid PVST+、ガード機能、showコマンド・ping・tracerouteによる調査。",
      quizFile: "data/quiz/ch05.js",
      test: "chapters/ch05/test.html",
      lessons: [
        { id: "5-1", fig: "loop", short: "ループとSTP", title: "ループとSTPの考え方", file: "chapters/ch05/lesson01.html", min: 20 },
        { id: "5-2", fig: "tree", title: "Rapid PVST+（ルートブリッジとポートの役割）", file: "chapters/ch05/lesson02.html", min: 20 },
        { id: "5-3", fig: "shield", short: "PortFastとガード", title: "PortFastと各種ガード機能", file: "chapters/ch05/lesson03.html", min: 20 },
        { id: "5-4", fig: "lens", short: "原因の探し方", title: "show・ping・tracerouteで原因を探す", file: "chapters/ch05/lesson04.html", min: 20 },
        { id: "5-5", fig: "log", short: "ログとキャプチャ", title: "ログとパケットキャプチャの読み方", file: "chapters/ch05/lesson05.html", min: 20 }
      ]
    },
    {
      no: 6, id: "ch06", title: "ルーティングの基本",
      desc: "ルーティングテーブルの読み方、スタティックルート（IPv4/IPv6）。ここからPacket Tracer演習。",
      quizFile: "data/quiz/ch06.js",
      test: "chapters/ch06/test.html",
      lessons: [
        { id: "6-1", fig: "sign", title: "ルーティングとは", file: "chapters/ch06/lesson01.html", min: 15 },
        { id: "6-2", fig: "table", short: "ルーティング表", title: "ルーティングテーブルの読み方", file: "chapters/ch06/lesson02.html", min: 20 },
        { id: "6-3", fig: "aim", short: "転送先の選び方", title: "転送先の選び方（最長一致・AD・メトリック）", file: "chapters/ch06/lesson03.html", min: 20 },
        { id: "6-4", fig: "way", short: "静的ルート IPv4", title: "スタティックルート（IPv4）", file: "chapters/ch06/lesson04.html", min: 20 },
        { id: "6-5", fig: "way2", short: "静的ルート IPv6", title: "スタティックルート（IPv6）とフローティング", file: "chapters/ch06/lesson05.html", min: 20 },
        { id: "6-6", fig: "lab", short: "演習：静的ルート", title: "Packet Tracer演習：静的ルーティング", file: "chapters/ch06/lesson06.html", min: 30 }
      ]
    },
    {
      no: 7, id: "ch07", title: "OSPFと冗長化",
      desc: "単一エリアOSPFv2/OSPFv3、DR/BDR、HSRP・VRRP。",
      quizFile: "data/quiz/ch07.js",
      test: "chapters/ch07/test.html",
      lessons: [
        { id: "7-1", fig: "mesh", title: "OSPFの考え方", file: "chapters/ch07/lesson01.html", min: 20 },
        { id: "7-2", fig: "pair", short: "ネイバー", title: "ネイバーと隣接関係", file: "chapters/ch07/lesson02.html", min: 20 },
        { id: "7-3", fig: "crown", short: "DR/BDR", title: "DR/BDRとルーターID", file: "chapters/ch07/lesson03.html", min: 20 },
        { id: "7-4", fig: "six", title: "OSPFv3（IPv6用）", file: "chapters/ch07/lesson04.html", min: 15 },
        { id: "7-5", fig: "twin", title: "HSRPとVRRP", file: "chapters/ch07/lesson05.html", min: 20 },
        { id: "7-6", fig: "lab", title: "Packet Tracer演習：OSPF", file: "chapters/ch07/lesson06.html", min: 30 }
      ]
    },
    {
      no: 8, id: "ch08", title: "ネットワークサービス",
      desc: "DHCP、DNSレコード、NAT/PAT、SFTP/SCP、Syslog、SNMP。",
      quizFile: "data/quiz/ch08.js",
      test: "chapters/ch08/test.html",
      lessons: [
        { id: "8-1", fig: "give", title: "DHCP（サーバー・クライアント・リレー）", file: "chapters/ch08/lesson01.html", min: 20 },
        { id: "8-2", fig: "book", short: "DNS", title: "DNSとレコードの種類", file: "chapters/ch08/lesson02.html", min: 20 },
        { id: "8-3", fig: "swap", title: "NATとPAT", file: "chapters/ch08/lesson03.html", min: 20 },
        { id: "8-4", fig: "safe", short: "SFTP/SCP", title: "SFTP/SCPで設定ファイルを扱う", file: "chapters/ch08/lesson04.html", min: 15 },
        { id: "8-5", fig: "log", short: "Syslog", title: "Syslogとログの重要度", file: "chapters/ch08/lesson05.html", min: 15 },
        { id: "8-6", fig: "gauge", title: "SNMP", file: "chapters/ch08/lesson06.html", min: 20 },
        { id: "8-7", fig: "lab", short: "演習：DHCPとNAT", title: "Packet Tracer演習：DHCPとNAT", file: "chapters/ch08/lesson07.html", min: 30 }
      ]
    },
    {
      no: 9, id: "ch09", title: "セキュリティ",
      desc: "ローカルユーザーとAAA、VPN、ACL、スイッチのセキュリティ機能。",
      quizFile: "data/quiz/ch09.js",
      test: "chapters/ch09/test.html",
      lessons: [
        { id: "9-1", fig: "idcard", short: "認証とAAA", title: "ユーザー認証とAAA（TACACS+/RADIUS）", file: "chapters/ch09/lesson01.html", min: 20 },
        { id: "9-2", fig: "tunnel", title: "VPN（IPsec）", file: "chapters/ch09/lesson02.html", min: 15 },
        { id: "9-3", fig: "acl", short: "標準ACL", title: "ACL①（標準ACL）", file: "chapters/ch09/lesson03.html", min: 20 },
        { id: "9-4", fig: "funnel", short: "拡張ACL", title: "ACL②（拡張ACL・名前付きACL）", file: "chapters/ch09/lesson04.html", min: 20 },
        { id: "9-5", fig: "lock", short: "ポートセキュリティ", title: "スイッチのセキュリティ①（ポートセキュリティ・ストーム制御）", file: "chapters/ch09/lesson05.html", min: 20 },
        { id: "9-6", fig: "eye", short: "DHCPスヌーピング", title: "スイッチのセキュリティ②（DHCPスヌーピング・DAI・RAガード）", file: "chapters/ch09/lesson06.html", min: 20 },
        { id: "9-7", fig: "lab", title: "Packet Tracer演習：ACL", file: "chapters/ch09/lesson07.html", min: 35 }
      ]
    },
    {
      no: 10, id: "ch10", title: "運用管理とAI",
      desc: "管理方式の違い、Ansible、AIエージェント、生成AIへの指示の出し方。",
      quizFile: "data/quiz/ch10.js",
      test: "chapters/ch10/test.html",
      lessons: [
        { id: "10-1", fig: "slide", short: "管理の方式", title: "ネットワーク管理の方式（機器・クラウド・コントローラー・IaC）", file: "chapters/ch10/lesson01.html", min: 20 },
        { id: "10-2", fig: "book2", short: "Ansible", title: "Ansibleでコマンドを実行する", file: "chapters/ch10/lesson02.html", min: 20 },
        { id: "10-3", fig: "bot", short: "AIエージェント", title: "AIエージェントとネットワーク運用", file: "chapters/ch10/lesson03.html", min: 15 },
        { id: "10-4", fig: "chat", short: "プロンプト", title: "生成AIへの指示（プロンプト）の組み立て方", file: "chapters/ch10/lesson04.html", min: 20 }
      ]
    },
    {
      no: 11, id: "ch11", title: "障害対応と総仕上げ",
      desc: "障害対応の進め方、出力を読んで原因を見つけるドリル、壊れた構成を直す演習。終わったら模擬試験へ。",
      quizFile: "data/quiz/ch11.js",
      lessons: [
        { id: "11-1", fig: "steps", short: "障害対応の進め方", title: "障害対応の進め方", file: "chapters/ch11/lesson01.html", min: 20 },
        { id: "11-2", fig: "pcfix", short: "障害ドリル①", title: "障害ドリル① PCとスイッチ", file: "chapters/ch11/lesson02.html", min: 25 },
        { id: "11-3", fig: "rtfix", short: "障害ドリル②", title: "障害ドリル② ルーターとサービス", file: "chapters/ch11/lesson03.html", min: 25 },
        { id: "11-4", fig: "care", short: "演習：構成を直す", title: "Packet Tracer演習：壊れた構成を直す", file: "chapters/ch11/lesson04.html", min: 45 }
      ]
    }
  ]
};
