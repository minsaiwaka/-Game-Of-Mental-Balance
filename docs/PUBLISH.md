# 历代源码与素材

仓库根目录是 0.24.0。历史文件放在 [archive](../archive/) 中，多处用到的相同文件只存一次。[各版清单](../archive/manifests/)记录文件名、原目录及 SHA-256。

## 恢复

在仓库根目录运行以下命令，使用 Node.js 22 或更高版本。每条恢复命令都将文件写入仓库外的一个新目录。目录名可以自行更换。

| 内容 | 命令 |
| --- | --- |
| 查看分组和文件数 | `node scripts/archive.cjs list` |
| 核对备份 | `node scripts/archive.cjs verify` |
| 取出第一版源码 | `node scripts/archive.cjs restore ../night-window "packages/夜班藥窗-專案源碼"` |
| 取出 0.24.0 工程 | `node scripts/archive.cjs restore ../mb-024 "outputs/精神配平師-0.24.0"` |
| 取出 Godot 工程 | `node scripts/archive.cjs restore ../mb-godot "outputs/精神配平師-Godot-0.1.0"` |
| 取出原始画稿 | `node scripts/archive.cjs restore ../mb-originals originals` |
| 按原目录恢复全部文件 | `node scripts/archive.cjs restore ../mb-restored` |

完整恢复约占 3.55 GiB。脚本逐个核对写出的文件，目标目录已存在时会停止。Windows 下建议选择较短的目标路径。

## 在哪里找

| 分组 | 内容 |
| --- | --- |
| `outputs` | 单独交付的离线版、插图、界面截图、音频和剧情设计稿。0.2.0 保留在《夜班藥窗》0.2 离线 HTML 中。 |
| `outputs/版本目录` | 现存的各版源码、角色、场景、包装图、本地化数据、测试和字体许可。 |
| `packages/包名` | 早期源码包与音频包中的文件，已按原来的目录展开。 |
| `originals` | 按制作日期整理的原始画稿。 |
| `work` | 角色分层、未采用的图像、早期脚本、原始数据、试听和界面试稿。 |
| `stages/构建目录` | 从桌面构建中提取的应用文件。0.4.0 的五份应用快照以 `stages/desktop-build-` 开头，末次快照为 `stages/desktop-build-1792420370086`。 |

历史文件按现有原件整理。本机账户路径已做匿名化处理，项目介绍见 [README](../README.md)。Windows 可执行文件、引擎缓存、浏览器配置、个人存档和测试日志单独留在本机。
