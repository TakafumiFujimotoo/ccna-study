"""見出し用フォント（Zen Maru Gothic Bold）から、教材で使う文字だけを抜き出して軽くする。
使い方: python3 tools/make-heading-font.py <ZenMaruGothic-Bold.ttf の場所>
新しい漢字を見出しに使って、そこだけ字の形が変わったら、もう一度実行する。"""
import glob, subprocess, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
chars = set(map(chr, range(0x20, 0x7F))) | set(map(chr, range(0x3040, 0x3100))) | set("　、。・「」『』（）！？：；／％＋－＝〜…―→←↑↓①②③④⑤⑥⑦⑧⑨×○")
for pat in ("*.html", "guide/*.html", "chapters/*/*.html", "data/*.js", "data/quiz/*.js", "assets/js/*.js", "brand/*.js", "cloud/*.html"):
    for f in glob.glob(os.path.join(root, pat)):
        chars |= set(open(f, encoding="utf-8").read())
# よく使う漢字（JIS第1水準）も入れて、書き足しても字が欠けにくくする
for hi in range(0xB0, 0xD0):
    for lo in range(0xA1, 0xFF):
        try: chars.add(bytes([hi, lo]).decode("euc_jp"))
        except UnicodeDecodeError: pass
txt = "/tmp/heading-chars.txt"
open(txt, "w", encoding="utf-8").write("".join(sorted(c for c in chars if c >= " ")))
subprocess.check_call([sys.executable, "-m", "fontTools.subset", sys.argv[1], "--text-file=" + txt, "--flavor=woff2", "--layout-features=palt,kern", "--output-file=" + os.path.join(root, "brand/heading.woff2")])
print(len(chars), "文字", os.path.getsize(os.path.join(root, "brand/heading.woff2")) // 1024, "KB")
