# 四方世界油猴脚本

用于 [四方世界](https://play.four-cornered.world/) 的四个油猴脚本。按需下载表中的 .user.js 文件，再通过 Tampermonkey 导入。更新时导入同名脚本并刷新游戏页面。

| 脚本 | 版本 | 用途 |
| --- | --- | --- |
| [导出人物资料](scripts/sifang-export-character.user.js) | 2.6.8 | 从人物卡复制人物资料，支持同步到智绘姬和生成角色照。 |
| [放大气泡头像](scripts/sifang-enlarge-avatar.user.js) | 1.0.0 | 点击正文里的对话头像，查看大图。 |
| [智绘姬正文插图适配](scripts/sifang-chatu8-inline.user.js) | 1.2.6 | 恢复正文插图并适配宽度。补图使用 Blob 地址，缺少原生重生入口时在图片上方补上「重跑图片」。 |
| [智绘姬重跑插图](scripts/sifang-chatu8-rerun.user.js) | 1.0.0 | 从指定楼层重新运行该楼的插图生成。 |

使用智绘姬相关功能时，需要在当前存档启用智绘姬。「重跑插图」还需要在智绘姬的「正则」中启用「点击触发开关」。\n

## 阅读与朗读

[安装正文与商议朗读桥接 0.5.33](https://raw.githubusercontent.com/hequanb/four-cornered-world-userscripts/main/read-aloud/sifang-read-aloud.user.js) · [查看使用说明](read-aloud/)
