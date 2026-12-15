# 易境

[進入易境](https://twsam.github.io/yijing/) · [易經學堂](https://twsam.github.io/yijing/#learn) · [靜心起卦](https://twsam.github.io/yijing/#cast)

繁體中文易經互動網站。可逐爻切換陰陽、對照本卦與變卦，或透過卦序故事、錯綜配對、八卦矩陣和背誦口訣學習六十四卦。

## 執行方式

直接以瀏覽器開啟 index.html 即可使用。無需建置或安裝套件。收藏保存在目前瀏覽器，起卦結果可透過網址重現。

## 資料與字型

- 卦辭與爻辭取自維基文庫《周易》，透過 [meihua 公版經文資料](https://github.com/toastedqu/meihua/blob/main/app/data/classics.json) 整理並轉為繁體。白話導讀供學習參考。
- 卦序故事改寫自[《序卦傳》](https://zh.wikisource.org/zh-hant/周易/序卦)，背誦口訣參照[《周易本義》卦歌](https://zh.wikisource.org/zh-hant/周易本義_(四庫全書本)/卦歌)。
- 字型使用 Ma Shan Zheng 與 Noto Serif TC 的子集，授權見 [OFL-Ma.txt](OFL-Ma.txt) 和 [OFL-Noto.txt](OFL-Noto.txt)。
- 大衍筮法以 1、5、7、3 的權重快速模擬四種爻，三枚銅錢法獨立模擬三次投擲。

## 卦記與學習

- [易經學堂](https://twsam.github.io/yijing/#learn) 的十二章可直接用 #learn/1 到 #learn/8 打開。
- [手動輸入](https://twsam.github.io/yijing/#cast/manual) 接受由初爻到上爻的六個數字，可逐爻選擇或一次貼上。
- 結果頁選「儲存卦記」才會寫入本機。筆記不隨網址分享。梅花易數可在「複製給 AI」自行勾選一筆外應，其他卦記欄位一律不自動帶入。JSON 備份為明文，請自行保管。匯入時同一筆 ID 以現存資料為準。
- 卦象與爻位教學可參考[卦理基礎](https://sctc.amtbtn.org/resource/doc/f63fec52538b45.pdf#page=7)。

## 每日一卦與章節測驗

[每日一卦](https://twsam.github.io/yijing/#daily) 使用台灣國曆日期 YYYY-MM-DD。對日期字串取 FNV-1a 32 位元雜湊作為 Mulberry32 種子，連續抽取六爻，依 1、5、7、3 權重從初爻排至上爻。同一天得到相同卦象，日期不同仍可能重複。

[梅花易數](https://twsam.github.io/yijing/#cast/plum) 參考[年月日時起例](https://zh.wikisource.org/zh-hant/梅花易數/卷一)。輸入台灣時間，以瀏覽器農曆換算，農曆正月初一換年，閏月取原月數。子時自 23 時起，午夜換日。網址會保留所選日期與時間，分享前請留意。舊版固定午時卦記仍可閱讀。

[章節測驗](https://twsam.github.io/yijing/#quiz) 每次五題，支援錯題複習。分章最高分儲存在此瀏覽器，卦記備份不含成績。

## 梅花易數體用

[學堂第九章](https://twsam.github.io/yijing/#learn/9) 可自選本卦和動爻。時間卦以含動爻的三爻卦為用，另一卦為體，對照本卦、上下互與變動後的用卦。乾坤依[卷一](https://zh.wikisource.org/zh-hant/梅花易數/卷一)所載另一取法從變卦取互。此為[卷二](https://zh.wikisource.org/zh-hant/梅花易數/卷二)體用生剋的入門導讀，第十至十二章為時令旺衰、外應與應期練習。旺衰依農曆月數簡化，不採節氣換月。外應由使用者選填，只有確認儲存後才寫入卦記。應期以 2026-12-16 甲子日為基準，按台灣民用日期推算日支，列出次日起一輪地支供觀察，並非預測期限。


## 手機與離線閱讀

到[我的易境](https://twsam.github.io/yijing/#me)選擇外觀和內文字級，並確認離線資料已就緒。iPhone 可在 Safari 分享選單加入主畫面，Android 可從 Chrome 選單安裝。卦記、成績與收藏保存在目前的瀏覽器或 App，切換前請匯出卦記。起卦結果可下載 1080 × 1350 的 PNG，支援檔案分享的裝置可直接分享。圖片不含卦記、問題或外應。

離線功能需要 HTTPS 或 localhost。發布時同步更新 index.html 的版號、資源雜湊與 sw.js 的 RELEASE。快取從 HTML 的 link、script 與 style.css 的本地 url 取得清單。新增媒體或變更引用格式時請確認離線清單。

## 梅花易數個人化取法

[起卦](https://twsam.github.io/yijing/#cast/plum)與[學堂第十三章](https://twsam.github.io/yijing/#learn/13)提供年月日時、雙數、三數、文字與時間加數。四種新增取法採本站練習規則。設定只保存出生時支，當次勾選才把時支數加入動爻計算。網址與卦記記錄六爻、取法、起卦時間及是否加入出生時辰。複製內容省略實際出生時辰、原始報數與原句。分享結果仍可能讓人推算部分資訊。

已安裝 Chrome 和 Playwright 的環境可從根目錄執行 node tests/plum.cjs，測試離線起卦、設定、複製預覽、卦記及學堂。

## 起卦與機率

手動報數接受 1～99，隨機取數每欄獨立抽 1～96。[第十四章](https://twsam.github.io/yijing/#learn/14) 用列舉算出理論機率，再對兩個範圍各模擬 10,000 次。時支固定為卯，年月日合計取 17，不加入出生時辰。切換觀察項目沿用同一輪樣本。
