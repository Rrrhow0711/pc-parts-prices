# 電腦零件每日價格

每天記錄 8 項電腦零件在台灣主要通路的主流品牌最低價，網頁顯示最新價格和價格走勢。

- 網頁：`index.html`（GitHub Pages，從 `main` 分支根目錄發佈）
- 資料：`data/prices.json`
- 每日新增：把當天價格寫成 JSON，執行 `python3 scripts/add_day.py today.json`，再 commit 推上 `main`

## 每日資料格式

```json
{
  "date": "2026-12-12",
  "prices": {
    "ddr5-16gb":         {"price": 7884,  "product": "ADATA DDR5 16GB", "shop": "PChome"},
    "ddr4-16gb":         {"price": 5696,  "product": "...", "shop": "..."},
    "rtx-5060-ti-16gb":  {"price": 25590, "product": "...", "shop": "..."},
    "rtx-5070":          {"price": 28980, "product": "...", "shop": "..."},
    "rtx-5070-ti":       {"price": 47990, "product": "...", "shop": "..."},
    "ryzen-7-9800x3d":   {"price": 15000, "product": "...", "shop": "..."},
    "i7-14700":          {"price": 10590, "product": "...", "shop": "..."},
    "core-ultra-7-265k": {"price": 10000, "product": "...", "shop": "..."}
  }
}
```

當天沒查到的零件可以省略。同一天重跑會取代那天的資料，不會重複。
