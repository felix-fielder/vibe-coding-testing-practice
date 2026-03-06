# LoginPage 測試案例

> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限...

---

## [x] 【驗證權限】已登入使用者直接存取登入頁
**範例輸入**：已經處於 `isAuthenticated = true` 狀態的用戶存取 `/login`  
**期待輸出**：應自動重導向至 `/dashboard`，並且 `replace: true`

---

## [x] 【驗證權限】顯示授權過期訊息
**範例輸入**：從 `AuthContext` 接收到 `authExpiredMessage = "登入已過期"`  
**期待輸出**：畫面應顯示錯誤提示區塊 (error-banner) 包含 "登入已過期"，並呼叫 `clearAuthExpiredMessage`

---

## [x] 【前端元素】畫面初始渲染包含必要元素
**範例輸入**：無  
**期待輸出**：
- 應顯示標題 "歡迎回來" 與 "請登入以繼續"
- 應顯示電子郵件輸入框 (`placeholder="you@example.com"`)
- 應顯示密碼輸入框 (`placeholder="至少 8 個字元，需包含英數"`)
- 應顯示「登入」按鈕，且不可處於 disabled 狀態

---

## [x] 【function 邏輯】Email 格式驗證失敗
**範例輸入**：在此輸入框輸入 "invalid-email"，點擊登入按鈕  
**期待輸出**：畫面上電子郵件輸入框下方應顯示 "請輸入有效的 Email 格式"的錯誤訊息，並且不會觸發 API 請求

---

## [x] 【function 邏輯】密碼長度驗證失敗
**範例輸入**：Email 輸入 "test@example.com"，密碼輸入 "1234567"，點擊登入按鈕  
**期待輸出**：畫面密碼輸入框下方應顯示 "密碼必須至少 8 個字元"，並且不會觸發 API 請求

---

## [x] 【function 邏輯】密碼格式 (缺英文字母或數字) 驗證失敗
**範例輸入**：Email 輸入 "test@example.com"，密碼輸入 "12345678" 或 "abcdefgh"，點擊登入按鈕  
**期待輸出**：畫面密碼輸入框下方應顯示 "密碼必須包含英文字母和數字"，並且不會觸發 API 請求

---

## [x] 【Mock API】登入成功流程
**範例輸入**：輸入符合格式的 Email ("test@example.com") 與密碼 ("Password123")，點擊登入按鈕  
**期待輸出**：
- 提交期間，按鈕應顯示 "登入中..." 並且按鈕被 disabled
- 電子郵件與密碼輸入框應被 disabled
- 登入成功後，路由應重導向至 `/dashboard` (`replace: true`)

---

## [x] 【Mock API】登入失敗流程
**範例輸入**：輸入符合格式但是帳密錯誤的資料 ("wrong@example.com", "Wrong123")，API 回傳 `401 Unauthorized` 包含 message "帳號或密碼錯誤"  
**期待輸出**：
- 提交期間呈現 loading 狀態
- 請求結束後恢復正常狀態 (非 loading、解除 disabled)
- 登入表單上方顯示 error-banner，內容為 "帳號或密碼錯誤"

---

## [ ] 【Mock API】登入失敗流程 (未提供錯誤訊息)
**範例輸入**：輸入格式正確的資料，API 發生未知的網路錯誤 (無 response data message)  
**期待輸出**：error-banner 顯示預設錯誤訊息 "登入失敗，請稍後再試"
