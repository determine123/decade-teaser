#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 countries_master.json 转成可供网页离线加载的 JS 数据文件。

用法：
    python tools/build_countries_js.py [countries_master.json 路径]

默认读取 ../global_life_data 位置的汇总文件，输出到 assets/countries_master.js。
"""

import json
import shutil
import sys
from datetime import datetime
from pathlib import Path

PROJECT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = Path(r"D:\Hackathon\抖音AI创变者计划赛道\global_life_data\countries_master.json")
ASSETS = PROJECT / "assets"


def pick(metrics, *keys):
    for key in keys:
        val = metrics.get(key)
        if val is not None and val != "":
            return val
    return None


def build(source: Path) -> None:
    if not source.is_file():
        raise SystemExit(f"找不到数据文件：{source}")

    ASSETS.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, ASSETS / "countries_master.json")

    master = json.loads(source.read_text(encoding="utf-8"))
    rows = []
    for country in master["countries"]:
        m = country["metrics"]
        years = country.get("metric_years", {})
        rows.append({
            "iso3": country["iso3"],
            "iso2": country["iso2"],
            "nameEn": country["name_en"],
            "region": country["region"],
            "income": country["income_level"],
            "population": pick(m, "population"),
            "births": pick(m, "estimated_annual_births"),
            "weight": pick(m, "birth_weight_share"),
            "life": pick(m, "life_exp_total"),
            "gdpIntl": pick(m, "gdp_ppp_current", "gdp_ppp_const2021"),
            "gdpFeel": pick(m, "gdp_ppp_rmb_feel"),
            "school": pick(m, "mean_schooling_years"),
            "happy": pick(m, "life_satisfaction"),
            "fertility": pick(m, "fertility_rate"),
            "dataYear": pick(years, "population"),
        })

    bundle = {
        "generatedAt": master.get("generated_at"),
        "builtAt": datetime.now().isoformat(timespec="seconds"),
        "countryCount": len(rows),
        "chinaPppFactor": master.get("china_ppp_rmb_factor"),
        "countries": rows,
    }
    payload = "window.COUNTRIES_MASTER = " + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n"
    target = ASSETS / "countries_master.js"
    target.write_text(payload, encoding="utf-8")
    print(f"已写入 {target}（{len(rows)} 国，{target.stat().st_size / 1024:.1f} KB）")
    print(f"已复制 {ASSETS / 'countries_master.json'}")


if __name__ == "__main__":
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SOURCE)
