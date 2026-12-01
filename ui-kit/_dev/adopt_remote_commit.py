# -*- coding: utf-8 -*-
"""adopt_remote_commit.py · 把远端 web commit 原样接回本地对象库（fetch 被阻断时）"""
import json, subprocess, sys, urllib.request
from datetime import datetime

ROOT = r"D:\小勺一路向南"
SHA = sys.argv[1] if len(sys.argv) > 1 else "5d09c668b9eb56214a2305922ac44712db7fcc94"
REPO = "OrnithologyGroup/SpoonyBird"

def git(*args, inp=None):
    r = subprocess.run(["git", "-C", ROOT, "-c", "core.quotePath=false"] + list(args),
                       input=inp, capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.decode("utf-8", "replace"))
    return r.stdout

cred = subprocess.run(["git", "credential", "fill"], input=b"protocol=https\nhost=github.com\n\n",
                      capture_output=True).stdout.decode()
tok = [l[9:] for l in cred.splitlines() if l.startswith("password=")][0]
req = urllib.request.Request("https://api.github.com/repos/%s/git/commits/%s" % (REPO, SHA),
                             headers={"Authorization": "token " + tok,
                                      "Accept": "application/vnd.github+json",
                                      "User-Agent": "doubao-sync"})
c = json.loads(urllib.request.urlopen(req, timeout=60).read())

def ident_line(kind):
    p = c[kind]
    dt = datetime.fromisoformat(p["date"].replace("Z", "+00:00"))
    off = dt.utcoffset()
    secs = int(off.total_seconds())
    sign = "+" if secs >= 0 else "-"
    secs = abs(secs)
    tz = "%s%02d%02d" % (sign, secs // 3600, (secs % 3600) // 60)
    return "%s %s <%s> %d %s" % (kind, p["name"], p["email"], int(dt.timestamp()), tz)

headers = ["tree " + c["tree"]["sha"]]
headers += ["parent " + p["sha"] for p in c["parents"]]
headers += [ident_line("author"), ident_line("committer")]
head = ("\n".join(headers) + "\n\n").encode("utf-8")
msg = c["message"]
variants = []
for v in (msg, msg.rstrip("\n"), msg.rstrip("\n") + "\n"):
    if v not in variants:
        variants.append(v)

# web commit 带 GitHub PGP 签名：verification.payload 是去掉 gpgsig 头的原文，
# verification.signature 是装甲签名 → 插回 gpgsig 头才能复现原 sha
ver = c.get("verification") or {}
if ver.get("signature") and ver.get("payload"):
    payload = ver["payload"]
    phead, _, pbody = payload.partition("\n\n")
    sig = ver["signature"].rstrip("\n")
    raw = (phead + "\ngpgsig " + sig.replace("\n", "\n ") + "\n\n" + pbody).encode("utf-8")
    got = git("hash-object", "-t", "commit", "-w", "--stdin", inp=raw).decode().strip()
    print("signed variant -> %s %s" % (got[:8], "MATCH" if got == SHA else ""))
    if got == SHA:
        print("adopted", SHA)
        sys.exit(0)

for v in variants:
    raw = head + v.encode("utf-8")
    got = git("hash-object", "-t", "commit", "-w", "--stdin", inp=raw).decode().strip()
    print("variant len=%d -> %s %s" % (len(v), got[:8], "MATCH" if got == SHA else ""))
    if got == SHA:
        print("adopted", SHA)
        sys.exit(0)
print("FAILED to reproduce", SHA)
sys.exit(1)
