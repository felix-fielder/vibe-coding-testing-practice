# DashboardPage 測試案例

> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限...

---

## [x] 【前端元素】畫面初始渲染包含必要元素 (一般用戶角色)
**範例輸入**：`useAuth` 回傳的 `user` 物件具有 `role: 'user'`, `username: 'TestUser'`  
**期待輸出**：
- 應顯示標題 "儀表板"
- 應顯示「登出」按鈕
- 不應顯示 "🛠️ 管理後台" 的連結
- 應顯示 "Welcome, TestUser 👋" 以及 "T" (Avatar)
- 應顯示 badge "一般用戶"
- 應顯示 "商品列表" 標題

---

## [x] 【前端元素】畫面初始渲染包含必要元素 (Admin 角色)
**範例輸入**：`useAuth` 回傳的 `user` 物件具有 `role: 'admin'`  
**期待輸出**：
- 應顯示 "🛠️ 管理後台" 的連結 (to="/admin")
- 應顯示 badge "管理員"

---

## [x] 【function 邏輯】點擊登出按鈕
**範例輸入**：點擊「登出」按鈕  
**期待輸出**：
- 應呼叫 `logout()`
- 應呼叫 `navigate('/login', { replace: true, state: null })` 進行重導向

---

## [x] 【Mock API】初始化載入商品中狀態
**範例輸入**：元件剛掛載，`productApi.getProducts()` 尚未回傳結果  
**期待輸出**：應顯示 "載入商品中..." 的 loading 狀態

---

## [x] 【Mock API】成功載入商品列表
**範例輸入**：`productApi.getProducts()` 成功回傳商品陣列  
**期待輸出**：
- 不應顯示 loading 或 error 狀態
- 應正確把所有的商品渲染出來 (顯示商品名稱、描述及價格)

---

## [x] 【Mock API】載入商品失敗
**範例輸入**：`productApi.getProducts()` 回傳非 401 錯誤 (例如 500 Server Error)，包含 message "無法連接伺服器"  
**期待輸出**：
- 應顯示 error-banner 且內容為 "無法連接伺服器"
- 如果 API 沒有提供 message，應顯示預設錯誤訊息 "無法載入商品資料"

---

## [ ] 【Mock API】載入商品失敗 (401 Unauthorized)
**範例輸入**：`productApi.getProducts()` 回傳 status code 401 錯誤  
**期待輸出**：
- 不應覆蓋 error state(交由 interceptor 處理)
- 畫面上應保持原本狀態不顯示此錯誤造成的 error-banner
