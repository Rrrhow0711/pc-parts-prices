# 機票每日價格

網頁：`flights/index.html`（https://rrrhow0711.github.io/pc-parts-prices/flights/）

## 資料放哪裡

每天一個檔案，放在 `flights/data/`，檔名是當天日期：`flights/data/YYYY-MM-DD.json`（例如 `flights/data/2026-12-18.json`）。
同一天重查就直接覆蓋那天的檔案。網頁會自動讀這個資料夾裡所有日期檔，不用改其他檔案。
資料夾裡還沒有日期檔時，網頁會顯示 `flights/sample/` 的範例。

## 每日檔案格式

```json
{
  "date": "2026-12-18",
  "currency": "TWD",
  "flights": [
    {
      "from": "TPE",
      "to": "NRT",
      "depart": "2027-02-10",
      "return": "2027-02-15",
      "airline": "長榮航空",
      "flight_no": "BR198",
      "stops": 0,
      "price": 12880,
      "source": "Google Flights"
    }
  ]
}
```

必填：`date`、`flights`，每筆航班的 `from`、`to`（機場代碼）、`depart`（出發日 YYYY-MM-DD）、`airline`、`price`（數字，不含逗號和幣別）。
選填：`return`（回程日，單程就省略）、`flight_no`、`stops`（轉機次數，直飛填 0）、`depart_time`、`source`、`note`、`currency`（整份預設 TWD，單筆可另外指定）。

網頁把「from + to + depart + return」相同的航班算成同一個行程，每個行程一張卡片，畫出每天的最低價走勢。
