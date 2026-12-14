import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENTRY = "js/main.js"
OUT = ROOT / "app.js"

IMPORT = re.compile(r"^import\s+(.+?)\s+from\s+'([^']+)';[ \t]*\n?", re.M | re.S)
EXPORT_NAMED = re.compile(r"^export\s+(?:const|function)\s+([A-Za-z_$][\w$]*)", re.M)


def resolve(module, target):
    path = (ROOT / module).parent / target
    return path.resolve().relative_to(ROOT).as_posix()


def imports_of(module, code):
    return [(match, resolve(module, match.group(2))) for match in IMPORT.finditer(code)]


def load_order(module, seen, order):
    if module in seen:
        return
    seen.add(module)
    code = (ROOT / module).read_text(encoding="utf-8")
    for _, dependency in imports_of(module, code):
        load_order(dependency, seen, order)
    order.append(module)


def binding(names):
    names = names.strip()
    if names.startswith("{"):
        parts = [p.strip() for p in names.strip("{} \n").split(",") if p.strip()]
        return "{ " + ", ".join(p.replace(" as ", ": ") for p in parts) + " }", False
    return names, True


def wrap(module, code):
    def replace_import(match):
        names, is_default = binding(match.group(1))
        target = resolve(module, match.group(2))
        source = f"modules['{target}']" + (".default" if is_default else "")
        return f"const {names} = {source};\n"

    exported = EXPORT_NAMED.findall(code)
    code = IMPORT.sub(replace_import, code)
    if re.search(r"^export default ", code, re.M):
        code = re.sub(r"^export default ", "const defaultExport = ", code, flags=re.M)
        exported.append("default: defaultExport")
    code = re.sub(r"^export (const|function) ", r"\1 ", code, flags=re.M)
    if re.search(r"^export\b", code, re.M):
        raise SystemExit(f"{module}: не умею собирать такой export")
    return f"modules['{module}'] = (() => {{\n{code.rstrip()}\nreturn {{ {', '.join(exported)} }};\n}})();\n"


def main():
    order = []
    load_order(ENTRY, set(), order)
    parts = [wrap(module, (ROOT / module).read_text(encoding="utf-8")) for module in order]
    OUT.write_text("'use strict';\n(() => {\nconst modules = {};\n\n" + "\n".join(parts) + "})();\n", encoding="utf-8")
    print(f"OK: {len(order)} файлов -> {OUT.name}, {OUT.stat().st_size // 1024} КБ")


if __name__ == "__main__":
    main()
