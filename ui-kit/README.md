# ui-kit：正式版共享视觉素材

本目录现在只承担 **设计 Token、SVG、场景、明信片和资产生成工具** 的维护，不再是独立游戏入口。

## 正式游戏入口

请在项目根目录运行：

```bash
npm ci
npm run dev
```

或双击根目录 `启动游戏.bat`。详细说明见[使用与协作指南](../docs/使用与协作指南.md)。

界面位于 [src/ui](../src/ui/)，场景与角色渲染位于 [src/assets](../src/assets/)，游戏内容位于 [src/data](../src/data/)。

## 当前正式版使用的素材

| 素材 | 用途 |
| --- | --- |
| `tokens.css` | 全站颜色、字体、描边、圆角与动效 Token |
| `svg/birds/sbs.svg` | 主场景、首次欢迎页和图鉴共用的勺嘴鹬立绘 |
| `svg/birds/*.svg` | 其他图鉴鸟种与未解锁剪影 |
| `svg/tutor-chen.svg` | 导师老塍 |
| `scenes/*.jpg` | 主场景背景 |
| `postcards/*.jpg` | 小屋收藏 |

更换主场景勺嘴鹬时，只需替换 `svg/birds/sbs.svg`，并保持 260×220 视框，核对 `home.ts` 中眉纹与脚旗的位置；不要在前端另复制一份图片。

## 维护规则

1. 开工前阅读 `AGENTS.md` 和 `CONTRACT.md`。
2. 素材来源、授权、参考照片和艺术简化说明登记在 `ASSETS.md`。
3. 五种新图鉴鸟的生成脚本尚未入库。以 `ASSETS.md` 登记的 SVG 为准，避免用历史脚本覆盖。
4. 修改 `tokens.css` 后运行：

   ```bash
   python ui-kit/_dev/sync_tokens.py --check
   ```

5. 地图采用无国界自然地理表达；不加入敏感争议边界。
6. 带水印提案图、来源不明图片和本地审阅缓存不得入库。
