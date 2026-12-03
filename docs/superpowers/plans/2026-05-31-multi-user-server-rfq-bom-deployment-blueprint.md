# Dynamic Forecast Management System 多人上線 + RFQ/BOM 整合部署藍圖

**Goal:** 將目前本地可用版本部署到 server，支援多人同時使用，並與 RFQ 管理系統穩定交換料號/BOM資料。

**Scope:** 先做可上線 MVP（穩定、可追蹤、可回滾），再做效能與智能功能擴展。

---

## A. 目標架構（MVP）

1. **Frontend**：Vite build 後以 Nginx 靜態服務。
2. **Backend API**：Node/Express（既有 RFQ BOM sync API）獨立服務。
3. **Database**：PostgreSQL（單一資料來源，禁止 localStorage 作正式資料庫）。
4. **Auth**：帳密登入 + role 權限（admin/planner/viewer）。
5. **Audit Log**：所有匯入、修改、刪除都記錄 user/time/before/after。
6. **Integration**：RFQ 系統透過 API 匯入料號/BOM，保留 mapping 表。

---

## B. 分階段落地（可直接執行）

## Phase 1 — 單機 server 可用（1-2 天）

1. 建立環境變數（production）
   - `APP_ENV=production`
   - `API_BASE_URL=https://<your-domain>/api`
   - `DATABASE_URL=postgres://...`
   - `JWT_SECRET=<strong-secret>`
   - `RFQ_API_BASE_URL=https://<rfq-domain>`
   - `RFQ_API_TOKEN=<token>`

2. DB schema 最低需求
   - `users`
   - `customers`
   - `products`
   - `boms`
   - `forecast_versions`
   - `forecast_rows`
   - `import_exceptions`
   - `audit_logs`
   - `rfq_sync_jobs`

3. 服務啟動順序
   1) PostgreSQL
   2) Backend API
   3) Frontend Nginx

4. 驗收
   - `/` 前台可開
   - `/api/health` 回 200
   - admin 可登入
   - 匯入 Forecast 檔案成功且 exception 可見

---

## Phase 2 — 多人併發與資料一致性（2-3 天）

1. 實作 optimistic locking
   - `forecast_rows` 增加 `version_no`
   - 更新時條件：`where id=? and version_no=?`
   - 衝突回應：`409 CONFLICT`

2. 實作資料交易（transaction）
   - 匯入同一檔案：header 解析、row upsert、audit log 寫入要同 transaction。

3. 權限模型
   - `admin`：全部
   - `planner`：可匯入/修改 forecast，不可刪主資料
   - `viewer`：唯讀

4. 嚴謹規則（server-side）
   - quantity: `0 ~ 1,000,000,000`
   - customer 必須存在
   - partNo 必須通過 canonical mapping
   - 不允許直接寫入未知 partNo（進 exceptions）

---

## Phase 3 — RFQ 管理系統整合（2-4 天）

1. 新增 mapping 表
   - `rfq_part_mappings(rfq_part_no, canonical_part_no, status, updated_by, updated_at)`
   - `rfq_bom_mappings(rfq_bom_id, canonical_bom_id, status, updated_by, updated_at)`

2. 同步模式
   - **Pull**（每 5~15 分鐘）
   - 手動「立即同步」按鈕（管理者）

3. 同步流程
   1) 拉 RFQ 料號/BOM
   2) 正規化 + 比對 canonical
   3) 可匹配：寫入主資料
   4) 不可匹配：進 `import_exceptions`
   5) 寫入 `rfq_sync_jobs` + `audit_logs`

4. 錯誤處理
   - API timeout、401、schema drift 全部要落 log
   - 同步失敗不能覆蓋舊資料

---

## C. 效能目標與監控

1. UX 目標
   - 互動回應 < 500ms
   - 查詢列表 P95 < 800ms

2. API 目標
   - `/api/forecast/query` P95 < 1.2s
   - 匯入 5k rows < 20s（非同步任務可接受）

3. 監控項目
   - API latency / error rate
   - DB slow query
   - RFQ sync success rate
   - 前台 JS error rate

---

## D. 上線安全與回滾

1. 上線前
   - DB 備份
   - migrate dry-run
   - staging 壓測（至少 20 併發）

2. 上線時
   - 藍綠或滾動部署
   - 先切 10% 流量觀察 15 分鐘

3. 回滾條件
   - 5xx > 2%
   - 登入失敗率異常
   - RFQ sync 連續失敗 3 次

4. 回滾手順
   1) 切回舊版 app
   2) 停止新 sync job
   3) DB 邏輯回滾（只回滾 schema，不回滾已確認有效資料）

---

## E. 你現在可直接執行的下一批工作（順序）

1. 先把 localStorage 資料流改為 API/DB（保留 UI，不重寫頁面）
2. 增加 `users/roles/audit_logs` schema + migration
3. 做 forecast 匯入 server-side validation pipeline
4. 做 RFQ mapping + sync job
5. 做 staging 壓測 + 回滾演練

---

## F. 驗收清單（Done Definition）

- [ ] 3 位以上使用者可同時操作，不互相覆蓋資料
- [ ] 匯入錯誤都進 exceptions，可追蹤
- [ ] RFQ 料號/BOM 可成功導入並記錄 mapping
- [ ] 所有資料變更可 audit（誰、何時、改了什麼）
- [ ] 服務異常可在 10 分鐘內回滾
