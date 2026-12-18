# 機票比價：桃園—沖繩那霸

網頁：https://rrrhow0711.github.io/pc-parts-prices/prices.html#flights（比價頁上方選單切換「電腦零件價格」和「機票」）

## 資料放哪裡

**從 2026-12-18 起：寫進 Google 試算表「沖繩機票」的工作表 `data`。**
試算表：https://docs.google.com/spreadsheets/d/1G2cj1hAyvK3eGN89RbgTIR42Ljzke9hebjEkgxr-omE/edit

- 第一列是標題，不要改：`date, group, airline, source, depart_date, return_date, out_flight, out_time, ret_flight, ret_time, fare_2pax, out_bag_kg, out_bag_mode, out_bag_fee_min, out_bag_fee_max, ret_bag_kg, ret_bag_mode, ret_bag_fee_min, ret_bag_fee_max, total_min, total_max, diff_vs_base, note`
- 一列是一個選項（某天、某組別、某家航空的一個去回組合）。每天查完，在最下面新增列，舊的列不要刪，網頁用它們畫走勢。
- `date` 是查詢當天（台北時間），日期一律寫 `YYYY-MM-DD`。金額寫數字就好（可以有千分位逗號）。
- 每一欄的內容要一致：數字欄只放數字、空著就留空，不要混寫文字，否則 Google 可能把那格讀成空白。說明請寫在 `note`。
- 試算表要維持「知道連結的人可以檢視」，網頁才讀得到。

之前的資料留在 `flights/data/YYYY-MM-DD*.json`（清單在 `flights/data/index.json`，新增舊檔時要一起加進清單），網頁會和試算表的資料合在一起顯示，同一天同一家航空只顯示最便宜的組合。試算表讀不到時，網頁上方會顯示提示，下面照樣顯示 GitHub 上的資料。欄位意思和下面的 JSON 格式相同。

## 每日檔案格式（舊的 GitHub 檔案）

```json
{
  "date": "2026-12-18",
  "route": "桃園—沖繩那霸",
  "currency": "TWD",
  "options": [
    {
      "group": "主查",
      "depart_date": "2027-03-12",
      "return_date": "2027-03-16",
      "out_flight": "IT230",
      "out_time": "06:40–09:05",
      "ret_flight": "IT231",
      "ret_time": "10:05–10:45",
      "fare_2pax": 9680,
      "out_bag_kg": 20,
      "out_bag_mode": "加購",
      "out_bag_fee_min": 1200,
      "out_bag_fee_max": 1800,
      "ret_bag_kg": 20,
      "ret_bag_mode": "加購",
      "ret_bag_fee_min": 1200,
      "ret_bag_fee_max": 1800,
      "total_min": 12080,
      "total_max": 13280,
      "diff_vs_base": -920,
      "note": ""
    }
  ]
}
```

| 欄位 | 意思 |
|---|---|
| date | 查詢日期 |
| airline | 航空公司（選填，建議填）。沒填時網頁會用航班代號判斷，例如 MM＝樂桃、IT＝台灣虎航；去回不同家會顯示成「台灣虎航去＋樂桃回」 |
| source | 資料來源（選填），例如「台灣虎航官網」、「Google Flights」 |
| group | 組別：主查 或 備選 |
| depart_date / return_date | 去程日期 / 回程日期（YYYY-MM-DD） |
| out_flight / out_time | 去程航班 / 去程時間 |
| ret_flight / ret_time | 回程航班 / 回程時間 |
| fare_2pax | 票面價（雙人含稅） |
| out_bag_kg / out_bag_mode | 去程托運公斤數 / 去程托運方式（內含 或 加購） |
| out_bag_fee_min / out_bag_fee_max | 去程加購費最低 / 最高（每人） |
| ret_bag_kg / ret_bag_mode | 回程托運公斤數 / 回程托運方式 |
| ret_bag_fee_min / ret_bag_fee_max | 回程加購費最低 / 最高（每人） |
| total_min / total_max | 雙人含托運總價最低 / 最高 |
| diff_vs_base | 與基準價差額（比基準便宜填負數） |
| note | 備註 |

金額都填純數字（新台幣，不要逗號或 NT$）。沒有的值填 null。
網頁把「組別 + 去回程日期 + 去回程航班」相同的算成同一組行程，畫出每天 total_min 的走勢。

## 網頁怎麼顯示

每組日期一張表，一家航空一列（那家最便宜的組合）。最新一次查詢沒有的航空會顯示「這次尚未取得」和上次查到的價格；從來沒查到的顯示「尚未取得」。表格下面是每天各家的含托運總價。
