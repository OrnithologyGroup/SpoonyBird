# -*- coding: utf-8 -*-
"""
github_api_sync.py · 网络层只通 api.github.com 时的整史同步器
============================================================
github.com:443 被重置/超时（本机无代理在跑），git push 走不通；
api.github.com 可达 → 用 REST 对象库接口把本地历史原样搬上组织库：
  blob(base64) -> tree -> commit(逐条, 保留 author/committer/日期/消息) -> ref
目标：远端 commit sha 与本地完全一致（内容寻址），今后网络恢复可直接 push。
缓存 _dev/github_sync_cache.json，中断可续跑；只上传缓存里没有的对象。
用法：python github_api_sync.py [org/repo]   默认 OrnithologyGroup/SpoonyBird
"""
import base64, io, json, os, subprocess, sys, time, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

ROOT = r"D:\小勺一路向南"
_args = [a for a in sys.argv[1:] if not a.startswith("--")]
REPO = _args[0] if _args else "OrnithologyGroup/SpoonyBird"
REDO = "--redo" in sys.argv
API = "https://api.github.com/repos/" + REPO
CACHE = os.path.join(ROOT, r"ui-kit\_dev\github_sync_cache.json")

def git(*args, binary=False):
    r = subprocess.run(["git", "-C", ROOT, "-c", "core.quotePath=false"] + list(args), capture_output=True)
    if r.returncode != 0:
        raise RuntimeError("git %s: %s" % (args, r.stderr.decode("utf-8", "replace")))
    return r.stdout if binary else r.stdout.decode("utf-8")

def token():
    r = subprocess.run(["git", "credential", "fill"], input=b"protocol=https\nhost=github.com\n\n",
                       capture_output=True)
    for line in r.stdout.decode().splitlines():
        if line.startswith("password="):
            return line[9:]
    raise RuntimeError("no credential")

TOK = token()
def api(method, path, payload=None, raw=False):
    url = path if path.startswith("http") else API + path
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        "Authorization": "token " + TOK,
        "Accept": "application/vnd.github+json",
        "User-Agent": "doubao-sync",
        "Content-Type": "application/json",
    })
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                body = r.read()
                return body if raw else json.loads(body)
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf-8", "replace")
            if e.code in (403, 429) and "secondary rate" in msg.lower():
                time.sleep(20 * (attempt + 1)); continue
            raise RuntimeError("%s %s -> %s %s" % (method, url, e.code, msg[:400]))
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            if attempt == 3: raise
            time.sleep(5 * (attempt + 1))

cache = {"blobs": {}, "trees": {}, "commits": {}}
if os.path.exists(CACHE):
    cache.update(json.load(io.open(CACHE, encoding="utf-8")))
if REDO:
    cache["trees"] = {}; cache["commits"] = {}
    print("redo: trees/commits cache cleared (blobs kept)")
def save():
    io.open(CACHE, "w", encoding="utf-8").write(json.dumps(cache, ensure_ascii=False, indent=1))

def iso(unix_ts, tzstr):
    sign = 1 if tzstr[0] == "+" else -1
    off = sign * (int(tzstr[1:3]) * 3600 + int(tzstr[3:5]) * 60)
    return datetime.fromtimestamp(int(unix_ts), tz=timezone(timedelta(seconds=off))).isoformat()

def parse_commit(sha):
    raw = git("cat-file", "commit", sha, binary=True)
    head, _, body = raw.partition(b"\n\n")
    info = {"parents": [], "message": body.decode("utf-8")}
    for line in head.decode("utf-8").splitlines():
        k, _, v = line.partition(" ")
        if k == "tree": info["tree"] = v
        elif k == "parent": info["parents"].append(v)
        elif k in ("author", "committer"):
            ident, ts, tz = v.rsplit(" ", 2)
            name, _, email = ident.partition(" <")
            info[k] = {"name": name, "email": email.rstrip(">"), "date": iso(ts, tz)}
    return info

commits = git("rev-list", "--reverse", "main").split()
print("commits to sync:", len(commits))

# 0) 空库 bootstrap：对象库 API 对完全空库返回 409，先用 Contents API 落一个初始 commit
try:
    api("GET", "/git/ref/heads/main")
    print("repo already initialized")
except RuntimeError as e:
    if "409" in str(e) or "404" in str(e):
        readme = git("show", "main:README.md", binary=True)
        api("PUT", "/contents/README.md", {
            "message": "chore: bootstrap empty repository",
            "content": base64.b64encode(readme).decode(),
            "branch": "main",
            "author": {"name": "Tarbaka", "email": "tk25@mails.tsinghua.edu.cn"},
            "committer": {"name": "Tarbaka", "email": "tk25@mails.tsinghua.edu.cn"},
        })
        print("bootstrapped via contents API (dangling init commit, will be unreferenced)")
    else:
        raise

# 1) blobs
allblobs = {}
for c in commits:
    for line in git("ls-tree", "-r", c).splitlines():
        meta, path = line.split("\t")
        mode, typ, sha = meta.split()
        if typ == "blob":
            allblobs[sha] = (mode, path)
todo = [s for s in allblobs if s not in cache["blobs"]]
total = sum(int(git("cat-file", "-s", s)) for s in todo)
print("blobs total=%d todo=%d bytes=%d" % (len(allblobs), len(todo), total))
for i, sha in enumerate(todo):
    content = git("cat-file", "blob", sha, binary=True)
    r = api("POST", "/git/blobs", {"content": base64.b64encode(content).decode(), "encoding": "base64"})
    if r["sha"] != sha:
        raise RuntimeError("blob sha mismatch %s != %s" % (r["sha"], sha))
    cache["blobs"][sha] = r["sha"]
    if (i + 1) % 10 == 0:
        save(); print("  blobs %d/%d" % (i + 1, len(todo)))
save()
print("blobs done")

# 2) trees + commits（逐条，消息尾换行两种写法试到 sha 吻合为止）
msg_strip = None
prev_remote = None
for c in commits:
    if c in cache["commits"]:
        prev_remote = cache["commits"][c]; continue
    info = parse_commit(c)
    entries = []
    for line in git("ls-tree", "-r", c).splitlines():
        meta, path = line.split("\t")
        mode, typ, sha = meta.split()
        if typ == "blob":
            entries.append({"path": path, "mode": mode, "type": "blob", "sha": cache["blobs"][sha]})
    if info["tree"] in cache["trees"]:
        tree_sha = cache["trees"][info["tree"]]
    else:
        r = api("POST", "/git/trees", {"tree": entries})
        tree_sha = r["sha"]
        cache["trees"][info["tree"]] = tree_sha
        if tree_sha != info["tree"]:
            print("  WARN tree sha differs:", info["tree"], "->", tree_sha)
    parents = [cache["commits"][p] for p in info["parents"]] if info["parents"] else []
    variants = [info["message"], info["message"].rstrip("\n")] if msg_strip is None else \
               [info["message"].rstrip("\n")] if msg_strip else [info["message"]]
    got = None
    for vi, msg in enumerate(variants):
        payload = {"message": msg, "tree": tree_sha, "parents": parents,
                   "author": info["author"], "committer": info["committer"]}
        r = api("POST", "/git/commits", payload)
        if r["sha"] == c:
            got = r["sha"]; msg_strip = (vi == 1); break
        got = r["sha"]  # 不吻合也记下来，最后报告
    if got == c:
        print("commit MATCH", c[:8], info["message"].splitlines()[0][:30])
    else:
        print("commit MISMATCH local", c[:8], "remote", got[:8])
    cache["commits"][c] = got
    prev_remote = got
    save()

# 3) ref
final = cache["commits"][commits[-1]]
try:
    api("GET", "/git/ref/heads/main")
    api("PATCH", "/git/refs/heads/main", {"sha": final, "force": True})
    print("ref updated")
except RuntimeError:
    api("POST", "/git/refs", {"ref": "refs/heads/main", "sha": final})
    print("ref created")
repo = api("GET", "")
if repo.get("default_branch") != "main":
    api("PATCH", "", {"default_branch": "main"})
    print("default branch -> main")
print("DONE remote main =", final)
print("local  main =", commits[-1])
print("identical:", final == commits[-1])
