# 数据库与产品数据

Librarian 使用结构化产品数据进行选型。主工作树的转换器以八张 CSV 表为输入，生成供应用读取的产品 JSON。筛选主要在程序内存中比较产品记录。用于账户和会话的 SQLite 另见[会话数据库](../operations/session-database.md)。

## Family、Model 与 Variant

**Family 决定产品系列，Model 决定产品型号，Variant 决定该型号的具体配置。** 例如，电导率传感器系列收录了 `LFS1K0.1505` 和 `LFS1K0.1305`。它们的电导池常数分别为 0.68 cm⁻¹ 和 0.86 cm⁻¹，所以在目录里各有一条型号记录。

```text
Family  Conductivity Sensor（电导率传感器）
├── Model  LFS1K0.1505（0.68 cm⁻¹，内置 Pt1000）
│   ├── Variant  6W 接线 · Ni/Pt 导线 · Pt1000 B 级（F0.3）
│   ├── Variant  6W 接线 · Ni/Pt 导线 · Pt1000 C 级（F0.6）
│   ├── Variant  2I 接线 · Cu/Ag 导线 · Pt1000 B 级（F0.3）
│   └── Variant  2I 接线 · Cu/Ag 导线 · Pt1000 C 级（F0.6）
└── Model  LFS1K0.1305（0.86 cm⁻¹，内置 Pt1000）
```

上图展开了系列中的两个型号和 `LFS1K0.1505` 的全部四个变体。如果客户需要 `LFS1K0.1505`、Cu/Ag 导线和 B 级测温精度，就能直接落到 **2I 接线、Cu/Ag 导线、Pt1000 B 级**这一条。这里的 B/C 级描述内置 Pt1000 的测温精度。该型号的电导率量程 0.1–200 mS/cm 则记在型号层。

## 八表关系与产品层级

| 文件名 | 表的用途 | 关联方式 |
| --- | --- | --- |
| `Family_Model.csv` | 产品系列 | 用 `family_id` 标识系列 |
| `product_model.csv` | 产品型号 | 用 `model_id` 标识型号，`Belongs_to_family` 指向所属系列 |
| `Product_variant.csv` | 产品变体 | 用 `variant` 标识变体，`Belongs_to_model` 指向所属型号 |
| `Technical_Specification.csv` | 技术规格 | 用 `entity_id` 关联型号或变体，记录参数、值、单位与来源 |
| `Dimension.csv` | 尺寸 | 用 `entity_id` 关联型号或变体，记录尺寸、公差和条件 |
| `pin_assignment.csv` | 引脚分配 | 用 `entity_id` 关联型号或变体，记录引脚编号、用途和来源 |
| `Document_Metadata.csv` | 文档元数据 | 用 `Document_id` 登记文档标识、名称和类型 |
| `document_Variant_relationship.csv` | 文档关联 | 用 `Document_id` 和 `entity_id` 将资料绑定到适用型号或变体 |

### 系统级设计思想

<!-- OWNER_DESIGN_INPUT_START -->

选型往往落到订购变体。同一型号下的变体可能有不同引脚、尺寸或精度，因此用稳定标识维护系列、型号、变体及关联文档。修改规格时先定位受影响的实体和资料，再生成应用读取的 JSON。出现空值时保留未知，给筛选和证据判断处理。

<!-- OWNER_DESIGN_INPUT_END -->

## CSV 与 JSON

<!-- CODEX_TECHNICAL_INPUT_START -->

CSV 是适合逐行维护的表格文本。转换器依据各表的标识和关联组装产品数据，再写出 JSON（可表达层级关系的数据格式）。运行时筛选读取整理后的产品记录。数据中有某个系列，表示目录中有该系列的记录，实际问答覆盖仍须逐系列验证。

<!-- CODEX_TECHNICAL_INPUT_END -->

### 字段与单位标准化

要让数值可比较，先确认两列表达的是同一参数，再统一单位并保留来源。缺失表示资料尚未提供该值，检查时应与实际零值区分。运行时对用户条件的处理见 [Validator / Normalization](../pipeline/validator.md)。

## 更新与检查

<!-- CODEX_TECHNICAL_INPUT_START -->

更新时应先核对变更的表和来源文档，再检查型号归属、文档关联和关键参数。重新生成产品数据后，可抽查变更型号及代表性查询。

<!-- CODEX_TECHNICAL_INPUT_END -->

### 从八张表生成产品 JSON

八张表存放在 IST-Librarian 源码仓库根目录的 `CSV/`。在已获授权并拉取源码的本机，打开终端进入仓库根目录。两项工具使用 Python 标准库，可以离线运行。

```bash
mkdir -p /tmp/ist-catalog
python3 src/eight_table_converter.py --csv-dir CSV --output /tmp/ist-catalog/products.json
```

看到 `generated from all eight canonical tables` 即表示转换完成。输出是 `families → models → variants` 的产品 JSON，并带有规格、尺寸、引脚和文档关联。若提示表头缺列、主键重复或外键校验失败，按提示回到原 CSV 修正。历史尺寸记录引用不到来源规格会计入 JSON 的 `validation_warnings`，可跟进其样例。先使用指定的临时输出做核对。

### 用产品名或订货号查询刚生成的 JSON

用上面的 JSON，把同一款 LFS 电导率传感器分别按产品名和订货号查一次。两条命令应返回同一个变体。

```bash
python3 src/query.py --database /tmp/ist-catalog/products.json 'LFS1k0.1505.6w.B.010-6'
python3 src/query.py --database /tmp/ist-catalog/products.json 103856
```

输出把型号层和变体层的规格、尺寸与引脚分开显示，并列出关联文档。查询使用完整产品名、完整订货号或变体 ID，忽略大小写和多余空格。只有 `LFS1K0.1505` 这样的型号名时，先找到要核对的具体配置。省略末尾查询词会进入交互模式，输入 `q` 退出。省略 `--database` 时读取仓库根目录的 `MVP_sensor_product_knowledge.json`。

| 接口名 | 用途 | 位置 |
| --- | --- | --- |
| `build_knowledge()` | 逐表读入并核验标识和关系，再组装产品层级 | [八表转换器](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/src/eight_table_converter.py#L55) |
| `search_product()` | 沿系列、型号、变体匹配标识，找不到时再检查未分类产品 | [查找逻辑](https://github.com/zidingyiz/IST-Librarian/blob/76549f7c6aa7bbea994f6d4448112c4e6b07b533/src/query_core.py#L17) |
| `query.py` | 提供命令行查询，选择任意位置的转换输出 | [查询命令与用法](https://github.com/zidingyiz/IST-Librarian/tree/codex/catalog-query-handover#convert-the-eight-csv-tables-and-look-up-a-product) |

温度精度表和知识向量索引各自有生成步骤。需要更新运行资源时，根据 [RAG 知识架构](./rag.md)核对索引清单与来源，并对照仓库的精度查表和回归用例。

## 从新版手册更新到运行资源

先找修订影响的是**可用于筛选的规格**，还是**供问答引用的资料段落**。一次手册修订可能同时影响这两条路径。

::: details 真实案例 · LFS1K0.1107 电导率传感器入库
历史更新分两步完成。先加入型号 `M007` 与变体 `V015`，更新 `product_model.csv`、`Product_variant.csv`、`Technical_Specification.csv`、`Dimension.csv` 及产品 JSON。随后在 `Document_Metadata.csv` 登记手册 `DCLFS1107_E`（`DOC011`），并让规格、尺寸行引用它。若新版资料还要作为型号或变体的文档直接展示，再核对 `document_Variant_relationship.csv` 的绑定。

本轮在隔离副本里用冻结八表重建 JSON，按本例订货号查询得到 `LFS1K0.1107.2I.C.070-6.S`，型号电导率量程为 0.01–200 mS/cm。规格与尺寸的来源 ID 可在 JSON 中核对。这个案例用来说明资料怎样落到型号、变体和来源字段。
:::

| 修订影响 | 在隔离副本中更新 | 检查什么 |
| --- | --- | --- |
| 型号、变体、结构化规格、尺寸或关联 | 改相应 CSV，再用八表转换器重建根目录 `MVP_sensor_product_knowledge.json` | 用产品名和订货号查同一变体，核对改动字段、层级、来源 ID 和未改动的对照产品 |
| 八表、根目录产品 JSON 或温度精度标准 | 运行 `src/build_temperature_accuracy_lookup.py`，更新温度精度查表。即使本次只改电导率，八表和产品 JSON 也在其输入哈希中 | 核对输入指纹与变更后的目录一致，再跑温度精度及 Q19 回归；有业务差异时说明受影响变体 |
| RAG 资料文字、片段归属或由目录生成的产品片段 | 改 `qwen_product_kb/Source/` 中对应资料时，同时核对片段的型号或变体标注。按[RAG 索引更新](./rag.md#按片段变化选择索引更新方式)处理索引 | 新片段能召回且绑定到正确产品，旧片段不再被当作新版证据，清单与向量成对 |
| 产品 JSON 重新生成，但索引中的产品片段与顺序完全一致 | 在资料源未变的前提下，用元数据校验工具准备新清单 | 工具应报告产品片段与向量变化均为 0；保留与其配对的原向量 |

在独立的仓库副本中执行以下命令。根目录 JSON 是精度构建器和元数据工具读取的固定输入。查询工具可用原版默认入口核对该文件。

```bash
python3 src/eight_table_converter.py --csv-dir CSV --output MVP_sensor_product_knowledge.json
python3 src/query.py
python3 src/build_temperature_accuracy_lookup.py --output qwen_product_kb/data/temperature_accuracy_lookup.generated.json
```

在交互查询时输入本例的 `103867`，输入 `q` 退出。本轮离线验证了八表转换、查询、温度精度重建及产品片段一致性检查。准备发布时，把 CSV、产品 JSON、与之匹配的精度表，以及此次受影响的资料和索引一起验收。见[最小上线验收](../reference/regression-tests.md#最小上线验收)。
