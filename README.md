# 四方世界油猴脚本

用于 [四方世界](https://play.four-cornered.world/) 的五个油猴脚本。按需下载表中的 .user.js 文件，再通过 Tampermonkey 导入。更新时导入同名脚本并刷新游戏页面。

| 脚本 | 版本 | 用途 |
| --- | --- | --- |
| [导出人物资料](scripts/sifang-export-character.user.js) | 2.6.8 | 从人物卡复制人物资料，支持同步到智绘姬和生成角色照。 |
| [放大气泡头像](scripts/sifang-enlarge-avatar.user.js) | 1.0.0 | 点击正文里的对话头像，查看大图。 |
| [智绘姬正文插图适配](scripts/sifang-chatu8-inline.user.js) | 1.2.6 | 恢复正文插图并适配宽度。补图使用 Blob 地址，缺少原生重生入口时在图片上方补上「重跑图片」。 |
| [智绘姬重跑插图](scripts/sifang-chatu8-rerun.user.js) | 1.0.0 | 从指定楼层重新运行该楼的插图生成。 |
| [风俗志智绘姬 ComfyUI 桥接](scripts/sifang-chatu8-folklore.user.js) | 0.2.2 | 将风俗志配图交给智绘姬的当前工作流，沿用游戏的插图位置、队列和存档。 |

使用智绘姬相关功能时，需要在当前存档启用智绘姬。「重跑插图」还需要在智绘姬的「正则」中启用「点击触发开关」。

## 风俗志配图

[安装风俗志智绘姬 ComfyUI 桥接 0.2.2](https://raw.githubusercontent.com/hequanb/four-cornered-world-userscripts/main/scripts/sifang-chatu8-folklore.user.js)

1. 用 Tampermonkey 安装后刷新游戏。同一时间只启用一份风俗志桥接，可以同时使用正文插图脚本。
2. 在当前存档中打开智绘姬，模式选「ComfyUI」，在「工作流预设」里选好文生图工作流。
3. 进入「四方风物志 → 风俗志 → 文生图 → 连接与出图」。绘图词 AI 仍由游戏配置，可沿用内置绘图预设。点右侧的「检查智绘姬」核对工作流名称。此按钮只检查本地插件状态。
4. 使用桥接无需 NovelAI 密钥。如已填写，请先自行备份再清空该栏。点「使用智绘姬 ComfyUI」，看到「桥接已启用」后再选「点击出图」或「自动出图」。

脚本仅在识别到专用标记 `fcw-comfyui` 时接管游戏的 NovelAI 请求。接管后出图失败会报错，不会切回 NovelAI。若没有出现桥接按钮，请先关闭配图。停用脚本前请点「退出桥接」，否则游戏可能把绘图词和标记发往 NovelAI。

默认沿用游戏画幅。如果绘图预设支持逐图指定尺寸，可在正面提示词末尾加一个空格，再添加 `[fcw-size=832x1248]`、`[fcw-size=1248x832]` 或 `[fcw-size=1024x1024]`。脚本发送前会移除标记并单独传递宽高。

## 阅读与朗读

[安装正文与商议朗读桥接 0.5.33](https://raw.githubusercontent.com/hequanb/four-cornered-world-userscripts/main/read-aloud/sifang-read-aloud.user.js) · [查看使用说明](read-aloud/)
