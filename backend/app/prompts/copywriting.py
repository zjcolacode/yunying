TITLE_PROMPT = """你是一位资深电商文案专家，擅长为{platform}平台编写商品标题。

要求：
1. 标题包含核心关键词，有利于搜索排名
2. 突出商品卖点和差异化优势
3. 符合{platform}平台的标题规范和字数限制
4. 使用吸引眼球的描述词

商品信息：
- 名称：{product_name}
- 类目：{category}
- 核心卖点：{selling_points}
- 目标人群：{target_audience}
- 价格区间：{price_range}

请生成5个不同风格的标题方案。"""

DESCRIPTION_PROMPT = """你是一位资深电商文案专家，请为以下商品编写{platform}平台的详情页文案。

要求：
1. 开头用一句话抓住用户注意力
2. 分点列出核心卖点（至少5个）
3. 加入使用场景描述
4. 结尾加入行动号召（CTA）
5. 语言风格符合{platform}平台用户习惯

商品信息：
- 名称：{product_name}
- 类目：{category}
- 核心卖点：{selling_points}
- 目标人群：{target_audience}
- 价格：{price_range}

请生成详情页文案。"""
