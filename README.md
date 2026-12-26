# 風鈴鎮物語

手機和電腦瀏覽器都能玩的 2D 農場冒險遊戲：種田、採集、打怪、收服魔物、做料理、開餐廳。

遊玩：https://doris1230000-dev.github.io/romefarm/

## 檔案

- `index.html`、`style.css`：頁面與介面樣式
- `js/`：遊戲程式（不需要編譯，改完直接生效）
  - `js/fair.js` 節日活動；`js/pet.js` 夥伴的招式；`js/guest.js` 餐廳常客和小故事；`js/vip.js` 指名貴客（圖用 `tools/build_vip.py` 產生）；`js/east.js` 小鎮建設（東街：噴水池、書店、溫泉、夜市；圖用 `tools/build_east.py` 產生）；`js/townart.js` 風鈴鎮的手繪地圖、大樹和路燈（圖用 `tools/build_town.py` 產生），農場地圖用 `tools/build_farm.py`；`js/contest.js` 每週料理比賽；`js/kid2.js` 孩子幫忙和長大後的故事；`js/arena.js` 魔物競技場（蓋場地、盃賽、對打；地圖和獎盃用 `tools/build_arena.py` 產生）；`js/today.js` 今天的事（每天的消息、小目標、可以做的事）；`js/deep.js` 野外魔物的數量和再出現、強壯的魔物、寶箱、迷霧密林、遺跡地下街、星落迷宮（每次隨機的樓層）；`js/boss.js` 冰冠洞窟、熔核爐心、兩隻頭目和專屬武器；`js/order.js` 特別訂單；`js/album.js` 收藏冊和成就；`js/resto.js` 餐廳的評價和目標；`js/date.js` 約會；`js/wolf.js` 小夜；`js/hill.js` 月見丘（地圖用 `tools/build_hill.py` 產生）和月亮風鈴的許願；`js/kid.js` 孩子
  - `js/story.js` 第一部主線、小插曲、節日、員工；`js/story2.js` 第二部（第七到十四章）、章間的拜託、葛爺爺的信；`js/story3.js`～`js/story6.js` 第三部（第十五到二十二章）；`js/tale.js` 居民的個人故事；`js/talk.js`、`js/talk2.js` 日常台詞
- `assets/`：圖片。`assets/art/` 的檔名和寬度登記在 `js/art-list.js`
- `lib/`：Phaser 遊戲引擎
- `tools/`：切圖用的小工具，遊戲本身用不到

## 存檔

進度存在玩家自己的瀏覽器。換手機或換網址時，用「背包 → 設定存檔」的存檔碼搬過去。
