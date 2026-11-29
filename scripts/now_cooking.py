"""Gera data/now-cooking.json a partir da base "Now Cooking (site jantagames)" do Notion.

Roda no GitHub Action (.github/workflows/now-cooking.yml) com o segredo NOTION_TOKEN
(integração interna do Notion com acesso à base). Sem dependências: só a stdlib.

Regras (iguais à descrição da base no Notion):
- aparecem só projetos com Andamento em SHOW, ordenados por Ordem;
- progresso = checkboxes marcados / total de checkboxes na página do projeto;
- Etapa (EN) / Etapa (PT) = texto embaixo do nome; Tipo = símbolo e cor.
"""
import json, os, sys, urllib.request

DATABASE_ID = "427fd42aa0b481d3a974fca2a7f417c1"
SHOW = {"No fogão"}
KIND = {"△": "tri", "○": "circle", "□": "square", "✕": "cross"}
API = "https://api.notion.com/v1"
TOKEN = os.environ.get("NOTION_TOKEN", "")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "now-cooking.json")


def call(method, path, body=None):
    req = urllib.request.Request(API + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": f"Bearer {TOKEN}", "Notion-Version": "2022-06-28",
                                          "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def text(prop):
    if not prop:
        return ""
    items = prop.get("title") or prop.get("rich_text") or []
    return "".join(t.get("plain_text", "") for t in items).strip()


def todos(block_id, depth=0):
    done = total = 0
    cursor = None
    while True:
        q = f"/blocks/{block_id}/children?page_size=100" + (f"&start_cursor={cursor}" if cursor else "")
        res = call("GET", q)
        for b in res["results"]:
            if b["type"] == "to_do":
                total += 1
                done += bool(b["to_do"].get("checked"))
            if b.get("has_children") and depth < 2 and b["type"] not in ("child_page", "child_database"):
                d, t = todos(b["id"], depth + 1)
                done, total = done + d, total + t
        if not res.get("has_more"):
            return done, total
        cursor = res["next_cursor"]


def main():
    if not TOKEN:
        sys.exit("NOTION_TOKEN não definido")
    rows, cursor = [], None
    while True:
        body = {"page_size": 100, **({"start_cursor": cursor} if cursor else {})}
        res = call("POST", f"/databases/{DATABASE_ID}/query", body)
        rows += res["results"]
        if not res.get("has_more"):
            break
        cursor = res["next_cursor"]
    out = []
    for p in rows:
        pr = p["properties"]
        status = (pr.get("Andamento", {}).get("select") or {}).get("name")
        if status not in SHOW:
            continue
        tipo = (pr.get("Tipo", {}).get("select") or {}).get("name", "")
        done, total = todos(p["id"])
        out.append({
            "name": text(pr.get("Projeto")),
            "stage": {"en": text(pr.get("Etapa (EN)")), "pt": text(pr.get("Etapa (PT)"))},
            "kind": KIND.get(tipo[:1], "tri"),
            "progress": round(done / total, 3) if total else 0,
            "steps": [done, total],
            "link": pr.get("Link", {}).get("url"),
            "order": pr.get("Ordem", {}).get("number") or 99,
        })
    out.sort(key=lambda r: r["order"])
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"projects": out}, f, ensure_ascii=False, indent=1)
    print(f"{len(out)} projetos")


if __name__ == "__main__":
    main()
