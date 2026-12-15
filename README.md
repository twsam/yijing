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

- [易經學堂](https://twsam.github.io/yijing/#learn) 的八章可直接用 #learn/1 到 #learn/8 打開。
- [手動輸入](https://twsam.github.io/yijing/#cast/manual) 接受由初爻到上爻的六個數字，可逐爻選擇或一次貼上。
- 結果頁選「儲存卦記」才會寫入本機。筆記不隨網址或 AI 提問分享。JSON 備份為明文，請自行保管。匯入時同一筆 ID 以現存資料為準。
- 卦象與爻位教學可參考[卦理基礎](https://sctc.amtbtn.org/resource/doc/f63fec52538b45.pdf#page=7)。

## 每日一卦與章節測驗

[每日一卦](https://twsam.github.io/yijing/#daily) 參考[《梅花易數》年月日時起例](https://zh.wikisource.org/zh-hant/梅花易數/卷一)。取台灣日期，使用瀏覽器的農曆曆法。正月初一換年，閏月取原月數，時支固定午時（7）。因此只有八種本卦，並非六十四卦輪播。卦記中六爻數字是依動爻位置換算的表示方式。

[章節測驗](https://twsam.github.io/yijing/#quiz) 每次五題，支援錯題複習。分章最高分儲存在此瀏覽器，卦記備份不含成績。
