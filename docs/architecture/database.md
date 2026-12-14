# 数据库与产品数据

::: info 排版示例，非最终技术事实
本页示例用于评审文档布局，实际实现与运行环境待核实。
:::

## Family、Model 与 Variant

以下示意使用通用的产品分类语义。实际实体、基数和例外规则待确认。

```text
Family（系列示意）
└── Model（型号示意）
    └── Variant（变体示意）
```

| 概念 | 示例用途 |
| --- | --- |
| Family | 归集具有共同归属的型号 |
| Model | 识别可单独描述的产品型号 |
| Variant | 区分同一型号下的具体规格或配置 |

## 八表关系与产品层级

<!-- OWNER_DESIGN_INPUT_START -->

待作者填写：说明产品层级如何落到八张表，记录关系方向、主外键约定和有意保留的例外。

<!-- OWNER_DESIGN_INPUT_END -->

## CSV 与 JSON

<!-- CODEX_TECHNICAL_INPUT_START -->

待核实：核实输入格式、导入入口、字段含义和产物。

<!-- CODEX_TECHNICAL_INPUT_END -->

### 字段与单位标准化

待补充：定义、单位换算原则及缺失值处理。运行时校验见 [Validator / Normalization](../pipeline/validator.md)。

## 更新与检查

<!-- CODEX_TECHNICAL_INPUT_START -->

待核实：补充数据更新顺序、完整性检查和抽样验收方法。

<!-- CODEX_TECHNICAL_INPUT_END -->
