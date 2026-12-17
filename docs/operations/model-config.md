# 模型与 API 配置

模型配置决定每个阶段用哪个模型，以及怎样通过 API（程序调用模型的接口）获得结果。分类需要判断范围，Planner 需要整理条件，回答生成需要组织资料。这些任务的输出和响应时间要求不同，因此可以按阶段配置。

## 查配置文件位置和参数名

常见配置包括服务地址、模型标识、超时以及输出长度限制。部分服务提供 Thinking（推理模式）相关设置，其含义、代价和能否启用取决于服务与模型。实际参数和值待核实。

按[服务器登录](./server.md)接入生产机后，在服务器执行下面的查询。第一条显示服务引用的环境文件路径，后两条从当前发布的示例配置中列出模型相关变量名，便于对应失败阶段。

```bash
systemctl show ist-ai-librarian.service -p EnvironmentFiles
web_dir=$(systemctl show ist-ai-librarian.service -p WorkingDirectory --value)
awk -F= '/^(DASHSCOPE_[A-Z_]+|QWEN_[A-Z_]+)=/{print $1}' "${web_dir:?Web 工作目录为空}/qwen_product_kb/.env.example"
```

示例文件提供变量名称。实际配置和凭据由服务启动时注入，查故障时记下阶段、变量名和错误类别即可。

<!-- OWNER_DESIGN_INPUT_START -->

模型角色在故障排查中应区分。确认是哪一段出错，再核对应有模型；避免调整其他角色。

<!-- OWNER_DESIGN_INPUT_END -->

## 手动切换与验收

<!-- CODEX_TECHNICAL_INPUT_START -->

切换前先确认受影响的阶段，随后用代表性问题比较输出格式、内容和等待时间。记录原配置以便回退。实际切换方式与验证状态待补。

<!-- CODEX_TECHNICAL_INPUT_END -->

## 模型配置交接

Web 从服务私有环境获取配置。本地示例是 `qwen_product_kb/.env.example`。常见配置名为 `DASHSCOPE_API_KEY`、`DASHSCOPE_BASE_URL`、各阶段 `QWEN_*_MODEL` 和 `QWEN_PLANNER_THINKING`。分类、计划、回答和向量各有职责；冻结 Web 只明确固定 Planner Thinking 为 OFF。

如需切换模型，先记录旧值的受控位置，核对索引模型和维度，在隔离环境用录制用例回归。生产变更需批准。验收只记录角色与配置是否匹配，不读出真实密钥或客户会话。

## 变更前后的模型与索引基线

| 比较项 | 现有基线或核对位置 | 变更后比较 |
| --- | --- | --- |
| 范围、分类、Planner、回答模型 | 在受控验收记录中保存生产启动日志中的 `MODEL_RUNTIME`，它列出四个角色的实际模型标识。冻结 Web 已确认 Planner Thinking 为 OFF。仓库示例中的默认值仅供本地配置 | 固定相同问题和数据，比较产品范围、计划、已执行条件、候选与回答依据 |
| Embedding 与向量索引 | 冻结综合索引清单为 `text-embedding-v4`，1,024 维，1,212 个片段。发布记录关联代码提交、清单与向量文件哈希 | 比较模型、维度、片段总数和来源哈希，再检查已知型号的引用。更换嵌入模型时，查询模型和重建后的索引一起换 |
| 运行耗时 | 记录同一环境、相同用例和重复次数。已有实测仅作同版本参照 | 比较首轮和多轮等待时间，并记录请求失败或超时 |

生产服务启动后，可按[服务器登录](./server.md)找到对应服务日志。下面的命令仅筛选最后一条模型角色记录。结果放入受控验收文件中；找不到记录时，按获准配置来源确认并记录核验时间。

```bash
sudo -n journalctl -u ist-ai-librarian.service --no-pager -o cat \
  --grep='^MODEL_RUNTIME ' -n 1
```

对同一问题先记录旧版、再测候选版，优先只调整一个变量。换回答模型时，措辞可以变化，候选和证据约束仍应一致。换索引时，有来源的正文片段可以变化，结构化条件和候选仍按目录核对。详细步骤见[最小上线验收](../reference/regression-tests.md#最小上线验收)。
