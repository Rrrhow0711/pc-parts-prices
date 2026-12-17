# 機票比價：桃園—沖繩那霸

網頁：https://rrrhow0711.github.io/pc-parts-prices/#flights（首頁上方選單切換「電腦零件價格」和「機票」）

## 資料放哪裡

放在 `flights/data/`，檔名以查詢日期開頭：`YYYY-MM-DD.json`（Muse 的檔案），或 `YYYY-MM-DD-airlines.json`（各家航空的檔案）。
同一天可以有好幾個檔案，網頁會把同一天的檔案合在一起；同一天同一家航空只顯示最便宜的組合。同一天重查就覆蓋自己那個檔案。網頁會自動讀這個資料夾裡所有日期檔。資料夾裡還沒有日期檔時，網頁顯示 `flights/sample/` 的範例。

## 每日檔案格式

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
