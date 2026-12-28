# YF120-GE-100N 引擎展示間

可以啟動的 3D 互動引擎,用瀏覽器就能操作:**[開啟展示間](https://ikstudio0919-sudo.github.io/yf120-showroom/)**

![後燃器運轉](abhero.png)

- 停車、慢車、軍用推力、後燃器四段油門,以及 60 秒自動試車
- 打開進氣口蓋、機匣、管路,操作旁通閥、導片與噴口
- 剖面、分解圖、氣流路徑、零件說明
- 四級 LOD:883,239 / 375,430 / 119,515 / 50,077 個三角面,可依距離自動切換

| 打開機匣 | 分解圖 |
|---|---|
| ![](open.png) | ![](explode.png) |

## 快捷鍵
空白鍵 啟動/停車、↑↓ 油門、R 自動試車、F 機構往復、O 機匣、C 進氣口蓋、X 分解、K 剖面、G 氣流、N 零件名稱、L 燈光、J 環繞、M 聲音、0–3 LOD。

## Blender 檔
到 [Releases](../../releases) 下載 `YF120_Showroom.blend`(Blender 5.3)。開檔時選「Allow Execution」,在 3D 視窗按 `N`,點「YF120」分頁。

## 在自己的電腦執行
在 `docs` 資料夾執行 `python -m http.server`,再開啟 `http://localhost:8000`。

## 說明
愛好者製作的非官方模型,與通用電氣(GE)無關。轉速、溫度、起動時間是示意值,機匣上下分半是為了展示,部分內部構造為推測。網頁使用 [three.js](https://threejs.org/)(MIT 授權)。