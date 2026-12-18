# Hao’s Room｜像素工作室與每日比價

主站已移到 [rrrhow0711.github.io](https://github.com/Rrrhow0711/rrrhow0711.github.io)。原有首頁與比價書籤會自動導向新網址。此儲存庫繼續提供價格資料，請保留從 main 根目錄發佈的 GitHub Pages。

- [像素房間](https://rrrhow0711.github.io/)
- [電腦零件比價](https://rrrhow0711.github.io/parts/)
- [機票比價](https://rrrhow0711.github.io/flights/) · [機票資料更新說明](flights/README.md)

## 電腦零件每日價格

每天記錄 8 項電腦零件在台灣主要通路的主流品牌最低價，網頁顯示最新價格和價格走勢。

- 網頁由主站的 `parts/` 提供，繼續讀取這裡的資料。
- 資料：`data/prices.json`
- 每日新增：把當天價格寫成 JSON，執行 `python3 scripts/add_day.py today.json`，再 commit 推上 `main`

### 每日資料格式

每項零件列出各品牌（處理器則是各通路）當天查到的最低價，`add_day.py` 會算出平均價（`avg`）和最低價：

```json
{
  "date": "2026-12-12",
  "prices": {
    "ddr5-16gb": {"brands": [
      {"brand": "Kingston", "product": "Kingston DDR5-5600 16GB", "price": 7999, "shop": "PChome"},
      {"brand": "ADATA",    "product": "ADATA DDR5-4000 16GB",    "price": 5999, "shop": "原價屋"}
    ]},
    "ryzen-7-9800x3d": {"brands": [
      {"brand": "AMD", "product": "AMD Ryzen 7 9800X3D 盒裝", "price": 15000, "shop": "原價屋"}
    ]}
  }
}
```

零件 id：ddr5-16gb、ddr4-16gb、rtx-5060-ti-16gb、rtx-5070、rtx-5070-ti、ryzen-7-9800x3d、i7-14700、core-ultra-7-265k。
當天沒查到的零件可以省略。同一天重跑會取代那天的資料，不會重複。
