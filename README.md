# Paper Wishes · 剪纸寄愿

在月夜水乡里，剪一幅窗花、带锦鲤穿过水门、跟着灯笼奏一段旋律，再把碎成拼图的花瓶复原。可以独自游园，也可以在同一台电脑上双人对战。游戏支持中文和英文，离线运行。

![月夜水乡](assets/koi.png)

## 开始游戏

下载下方任意一个文件即可玩完整游戏。若 GitHub 显示文件过大，请在文件页点击 **Download raw file**。

- [Windows x64 单文件 EXE](dist/Paper%20Wishes%20-%20Moonlit%20Town.exe) 使用系统的 .NET Framework 和 Microsoft Edge WebView2 运行时。
- [单文件 HTML](dist/Paper%20Wishes%20-%20Moonlit%20Town.html) 可以用 Edge 或 Chrome 打开，无需启动服务器。

两种版本都内置了全部素材。进度和作品保存在当前设备的本地存储里，EXE 和浏览器版各自保存。可以在工坊导出 PNG。

## 怎么玩

| 入口 | 玩法 |
| --- | --- |
| 月夜游园 | 点击建筑，或用方向键、WASD 操控纸鹤，按 Enter 进入。河上有三封来信。 |
| 剪纸工坊 | 拖动剪纸或补纸，自定义镜像和重复次数。可以写贺卡，也可以把作品做成拼图。 |
| 游园闯关 | 单人闯关、双人对战或灯谜对决。每关结束后的灯谜可以关闭。 |

碧玉池用上下方向键或 **1 / 2 / 3** 换道。灯影阁用 **1–6** 点灯。双人灯谜中，红方用 **Z / X / C**，青方用 **J / K / L**。按 **P** 暂停。

## 从源码构建

在仓库根目录使用 Python 3.9 或更新版本。构建脚本仅使用 Python 标准库。

```sh
python build.py --html-only
```

Windows x64 上运行以下命令可以同时生成 HTML 和 EXE。脚本使用系统 .NET Framework 4.x 目录中的 `csc.exe`，输出位于 `dist/`。

```powershell
python build.py
```

- `src/` 包含游戏逻辑、界面样式、HTML 模板与 Windows 宿主。
- `assets/` 包含游戏插画、精灵图及图标。插画使用 OpenAI ImageGen 生成。
- `vendor/WebView2/` 包含构建所需的 Microsoft.Web.WebView2 1.0.2903.40 组件，附有 [LICENSE](vendor/WebView2/LICENSE.txt) 和 [NOTICE](vendor/WebView2/NOTICE.txt)。

## 离线回归测试

测试使用已安装的 Microsoft Edge 和 Python Playwright。运行前先构建 HTML，或直接使用仓库内的成品。

```sh
python -m pip install playwright
python tests/jade_pond.py
python tests/regression.py
python tests/verify.py
```

碧玉池测试检查中英文、标准和高手模式的拼音排版。其余测试覆盖游园、工坊、存档、拼图、灯笼和对战流程。测试截图位于 `tests/output/`。

