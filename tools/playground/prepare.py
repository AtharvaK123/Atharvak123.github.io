"""Fetch the public revisions, verify the Git objects and build browser sources."""
import base64
import hashlib
import json
from pathlib import Path
import re
import sys
import urllib.request

root = Path(__file__).resolve().parent
work = Path(sys.argv[1] if len(sys.argv)>1 else "work").resolve()
assets = root.parents[1]/"assets"/"playground"
work.mkdir(parents=True,exist_ok=True)
assets.mkdir(parents=True,exist_ok=True)
icons = {}
source = {}
originals = {}
for repo,revision in json.loads((root/"projects.json").read_text()).items():
    for name,sha in revision["files"].items():
        cached = work/"upstream"/Path(name).name
        if not cached.exists():
            cached.parent.mkdir(exist_ok=True)
            url = f'https://raw.githubusercontent.com/AtharvaK123/{repo}/{revision["commit"]}/{name}'
            with urllib.request.urlopen(url,timeout=40) as response:
                cached.write_bytes(response.read())
        data = cached.read_bytes()
        if hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest() != sha:
            raise ValueError(f"Git object changed for {repo}/{name}")
        if name.endswith(".png"):
            icons[name]="data:image/png;base64,"+base64.b64encode(data).decode()
        else:
            originals[name] = data.decode("utf-8")
            if name.endswith(".js"): continue
            source[name] = data.decode("utf-8").replace("\r\n","\n")
(assets/"icons.json").write_text(json.dumps(icons,separators=(",",":"))+"\n")

(assets/"sources.json").write_text(json.dumps(originals,ensure_ascii=False)+"\n")
rows = source.pop("MazeProject.txt").splitlines()
assert len(set(map(len,rows)))==1
(work/"Level.java").write_text("class Level { static final String[] rows={\n"+
    ",\n".join(json.dumps(line) for line in rows)+"\n}; }\n")
for name,code in source.items():
    # Bind desktop APIs to Runner.java. Keep ArrayList from the standard library.
    code = re.sub(r"^import (?!java\.util\.ArrayList).*\n","",code,flags=re.M)
    if name == "MazeProject.java":
        # The published file contains more rows than the original fixed-size array.
        code = code.replace("new String[36][]","new String[Level.rows.length][]")
        # TeaVM splits an empty regex with a leading empty string. Use one cell
        # per character so the wall data and the E/X column indices stay aligned.
        code = code.replace('String[] line = text.split("");',
            'String[] line = new String[text.length()];\n'
            '                for (int j = 0; j < line.length; j++) line[j] = text.substring(j, j+1);')
        # Original movement only allows spaces, preventing re-entry and the last step.
        code,count = re.subn(r'(maze\[[^\]]+\]\[[^\]]+\])\.equals\(" "\)',r'!\1.equals("#")',code)
        assert count == 8
        code = re.sub(r'^\s*System\.out\.print(ln)?\(.*?\);','',code,flags=re.M)
    (work/name).write_text(code)


# Resolve the pinned TeaVM compiler and its Java dependencies from Maven Central.
import os
import subprocess
import concurrent.futures

def dependency(item):
    path, digest = item
    file = work/"jars"/Path(path).name
    if not file.exists():
        file.parent.mkdir(exist_ok=True)
        with urllib.request.urlopen("https://repo.maven.apache.org/maven2/"+path,timeout=90) as response:
            file.write_bytes(response.read())
    if hashlib.sha256(file.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Dependency changed: {path}")
    return str(file)

with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    jars = list(pool.map(dependency,json.loads((root/"dependencies.json").read_text()).items()))
classes = work/"classes"
classes.mkdir(exist_ok=True)
files = [work/n for n in source] + [work/"Level.java", root/"Compile.java", root/"Runner.java"]
subprocess.run(["java","-m","jdk.compiler/com.sun.tools.javac.Main","-encoding","UTF-8",
                "-cp",os.pathsep.join(jars),"-d",str(classes), *map(str,files)],check=True)
subprocess.run(["java","-Xmx1g","-cp",os.pathsep.join([str(classes)]+jars),
                "Compile",str(assets)],check=True)
js = assets/"games.js"
js.write_bytes(b"// Compiled with TeaVM 0.12.3 (Apache-2.0). See tools/playground.\n"+js.read_bytes())
print("Browser files ready in", assets)
