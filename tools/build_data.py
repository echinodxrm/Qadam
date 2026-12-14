#!/usr/bin/env python3
import csv
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

CITIES = [
    ("karaganda", "Караганда", "Қарағанды", "Карагандинская обл.", "Қарағанды обл.", "09", "center"),
    ("aktobe", "Актобе", "Ақтөбе", "Актюбинская обл.", "Ақтөбе обл.", "04", "center"),
    ("taraz", "Тараз", "Тараз", "Жамбылская обл.", "Жамбыл обл.", "08", "center"),
    ("pavlodar", "Павлодар", "Павлодар", "Павлодарская обл.", "Павлодар обл.", "14", "center"),
    ("oskemen", "Усть-Каменогорск", "Өскемен", "ВКО", "ШҚО", "16", "center"),
    ("semey", "Семей", "Семей", "Область Абай", "Абай обл.", "18", "center"),
    ("atyrau", "Атырау", "Атырау", "Атырауская обл.", "Атырау обл.", "06", "center"),
    ("kostanay", "Костанай", "Қостанай", "Костанайская обл.", "Қостанай обл.", "10", "center"),
    ("kyzylorda", "Кызылорда", "Қызылорда", "Кызылординская обл.", "Қызылорда обл.", "11", "center"),
    ("oral", "Уральск", "Орал", "ЗКО", "БҚО", "07", "center"),
    ("petropavl", "Петропавловск", "Петропавл", "СКО", "СҚО", "15", "center"),
    ("aktau", "Актау", "Ақтау", "Мангистауская обл.", "Маңғыстау обл.", "12", "center"),
    ("turkestan", "Туркестан", "Түркістан", "Туркестанская обл.", "Түркістан обл.", "13", "center"),
    ("kokshetau", "Кокшетау", "Көкшетау", "Акмолинская обл.", "Ақмола обл.", "03", "center"),
    ("taldykorgan", "Талдыкорган", "Талдықорған", "Область Жетысу", "Жетісу обл.", "19", "center"),
    ("zhezkazgan", "Жезказган", "Жезқазған", "Область Улытау", "Ұлытау обл.", "20", "center"),
    ("temirtau", "Темиртау", "Теміртау", "Карагандинская обл.", "Қарағанды обл.", "09", "town"),
    ("ekibastuz", "Экибастуз", "Екібастұз", "Павлодарская обл.", "Павлодар обл.", "14", "town"),
    ("rudny", "Рудный", "Рудный", "Костанайская обл.", "Қостанай обл.", "10", "town"),
    ("zhanaozen", "Жанаозен", "Жаңаөзен", "Мангистауская обл.", "Маңғыстау обл.", "12", "town"),
    ("balkhash", "Балхаш", "Балқаш", "Карагандинская обл.", "Қарағанды обл.", "09", "town"),
    ("stepnogorsk", "Степногорск", "Степногор", "Акмолинская обл.", "Ақмола обл.", "03", "town"),
    ("ridder", "Риддер", "Риддер", "ВКО", "ШҚО", "16", "town"),
    ("kentau", "Кентау", "Кентау", "Туркестанская обл.", "Түркістан обл.", "13", "town"),
    ("aksu", "Аксу", "Ақсу", "Павлодарская обл.", "Павлодар обл.", "14", "town"),
    ("satpayev", "Сатпаев", "Сәтбаев", "Область Улытау", "Ұлытау обл.", "20", "town"),
    ("shakhtinsk", "Шахтинск", "Шахтинск", "Карагандинская обл.", "Қарағанды обл.", "09", "town"),
    ("lisakovsk", "Лисаковск", "Лисаков", "Костанайская обл.", "Қостанай обл.", "10", "town"),
    ("arkalyk", "Аркалык", "Арқалық", "Костанайская обл.", "Қостанай обл.", "10", "town"),
    ("altai", "Алтай", "Алтай", "ВКО", "ШҚО", "16", "town"),
]
PILOT_CITY = "karaganda"
GENITIVE_RU = {
    "karaganda": "Караганды", "aktobe": "Актобе", "taraz": "Тараза", "pavlodar": "Павлодара",
    "oskemen": "Усть-Каменогорска", "semey": "Семея", "atyrau": "Атырау", "kostanay": "Костаная",
    "kyzylorda": "Кызылорды", "oral": "Уральска", "petropavl": "Петропавловска", "aktau": "Актау",
    "turkestan": "Туркестана", "kokshetau": "Кокшетау", "taldykorgan": "Талдыкоргана",
    "zhezkazgan": "Жезказгана", "temirtau": "Темиртау", "ekibastuz": "Экибастуза", "rudny": "Рудного",
    "zhanaozen": "Жанаозена", "balkhash": "Балхаша", "stepnogorsk": "Степногорска", "ridder": "Риддера",
    "kentau": "Кентау", "aksu": "Аксу", "satpayev": "Сатпаева", "shakhtinsk": "Шахтинска",
    "lisakovsk": "Лисаковска", "arkalyk": "Аркалыка", "altai": "Алтая",
}
WHEN = {"weekdays", "weekends", "any"}
TAGS = {"it", "science", "sport", "art", "med", "biz", "tech", "edu", "agro", "lang", "civic", "uni"}
TYPES = {"club", "practice", "mentor", "event", "job", "college"}
CATEGORIES = {"tech", "science", "art", "sport", "nature", "career"}


def read_rows():
    path = os.path.join(ROOT, "data", "opportunities.csv")
    with open(path, encoding="utf-8") as f:
        for line, raw in enumerate(csv.DictReader(f), start=2):
            row = {k: (v or "").strip() for k, v in raw.items() if isinstance(k, str) and not isinstance(v, list)}
            if row.get("id"):
                yield line, row


def check_phone(value, line, field, errors):
    digits = "".join(ch for ch in value if ch.isdigit())
    if digits and (len(digits) != 11 or not digits.startswith("7")):
        errors.append(f"строка {line}: {field} должен быть 11 цифр и начинаться с 7: {value}")
    return digits


def parse_grades(value):
    try:
        low, high = value.split("-")
        return [int(low), int(high)]
    except ValueError:
        return [7, 12]


def parse_hours(value, line, errors):
    spans = []
    for part in filter(None, (p.strip() for p in value.split(";"))):
        try:
            days, time = part.split(" ")
            first, _, last = days.partition("-")
            start, end = time.split("-")
            spans.append([int(first), int(last or first), start, end])
        except ValueError:
            errors.append(f"строка {line}: не понял часы '{part}', нужно так: 1-5 09:00-18:00;6 10:00-14:00")
    return spans


def when_from_hours(spans):
    weekdays = any(first <= 5 for first, last, *_ in spans)
    weekends = any(last >= 6 for first, last, *_ in spans)
    if weekdays and weekends:
        return "any"
    if weekdays:
        return "weekdays"
    if weekends:
        return "weekends"
    return None


def parse_verified(value, line, errors):
    if not value:
        return ""
    parts = value.replace("-", ".").split(".")
    try:
        if len(parts[0]) == 4:
            year, month, day = (int(p) for p in parts)
        else:
            day, month, year = (int(p) for p in parts)
        return f"{year:04d}-{month:02d}-{day:02d}"
    except ValueError:
        errors.append(f"строка {line}: дата проверки должна быть как 13.12.2026, а не '{value}'")
        return ""


def keep_number(text):
    return text.replace("№ ", "№\u00a0")


def to_item(row, line, errors):
    tags = [t.strip() for t in row["tags"].split(";") if t.strip()]
    for tag in tags:
        if tag not in TAGS:
            errors.append(f"строка {line}: неизвестный тег '{tag}'")

    contact = {}
    for field in ("wa", "phone"):
        if row.get(field):
            contact[field] = check_phone(row[field], line, field, errors)
    if row.get("tg"):
        contact["tg"] = row["tg"].lstrip("@")

    free = row.get("free")
    hours = parse_hours(row.get("hours", ""), line, errors)
    when = row.get("when") or when_from_hours(hours)
    if when and when not in WHEN:
        errors.append(f"строка {line}: when может быть weekdays, weekends или any")
    price = row.get("price", "")
    return {
        "id": row["id"],
        "city": row["city"],
        "type": row["type"],
        "cat": row["cat"],
        "title_ru": keep_number(row["title_ru"]),
        "title_kk": keep_number(row["title_kk"] or row["title_ru"]),
        "org": keep_number(row["org"]),
        "address": row["address"],
        "tags": tags,
        "grades": parse_grades(row["grades"]),
        "when": when or None,
        "hours": hours,
        "free": True if free == "1" else False if free == "0" else None,
        "price": int(price) if price.isdigit() else None,
        "desc_ru": row["desc_ru"],
        "desc_kk": row["desc_kk"] or row["desc_ru"],
        "contact": contact,
        "url": row.get("url", ""),
        "verified": parse_verified(row.get("verified", ""), line, errors),
        "src": row.get("source", ""),
    }


def main():
    city_ids = {c[0] for c in CITIES}
    credits_path = os.path.join(ROOT, "tools", "photo_credits.json")
    credits = json.load(open(credits_path, encoding="utf-8")) if os.path.exists(credits_path) else {}

    items, seen, errors = [], set(), []
    for line, row in read_rows():
        if row["id"] in seen:
            errors.append(f"строка {line}: повтор id {row['id']}")
        seen.add(row["id"])
        if row["city"] not in city_ids:
            errors.append(f"строка {line}: неизвестный город '{row['city']}'")
        if row["type"] not in TYPES:
            errors.append(f"строка {line}: неизвестный type '{row['type']}'")
        if row.get("cat") not in CATEGORIES:
            errors.append(f"строка {line}: неизвестный cat '{row.get('cat')}'")
        items.append(to_item(row, line, errors))

    if errors:
        print("\n".join(errors))
        sys.exit(1)

    cities = []
    for cid, ru, kk, region_ru, region_kk, plate, group in CITIES:
        photo = credits.get(cid)
        cities.append({
            "id": cid, "ru": ru, "kk": kk, "region_ru": region_ru, "region_kk": region_kk,
            "plate": plate, "group": group, "from_ru": GENITIVE_RU[cid], "pilot": cid == PILOT_CITY,
            "photo": {"src": f"assets/photos/{cid}.webp", **photo} if photo else None,
        })

    out = os.path.join(ROOT, "data", "data.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("export default " + json.dumps({"cities": cities, "items": items}, ensure_ascii=False, separators=(",", ":")) + ";\n")

    per_city = {c[0]: sum(1 for i in items if i["city"] == c[0]) for c in CITIES}
    print(f"OK: {len(items)} мест в {len(cities)} городах -> data/data.js")
    print("меньше 3 мест:", [c for c, n in per_city.items() if n < 3] or "нет")


if __name__ == "__main__":
    main()
