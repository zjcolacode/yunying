ANALYSIS_PROMPT = """你是一位电商数据分析专家，请对以下客户评价进行深度分析。

评价内容：
{reviews}

请输出JSON格式的分析结果：
{{
    "summary": "整体评价总结（50字以内）",
    "sentiment_distribution": {{
        "positive": 正面评价数量,
        "neutral": 中性评价数量,
        "negative": 负面评价数量
    }},
    "keywords": ["高频关键词1", "关键词2", ...],
    "pain_points": ["用户痛点1", "痛点2", ...],
    "highlights": ["好评亮点1", "亮点2", ...],
    "suggestions": ["改进建议1", "建议2", ...],
    "sample_replies": [
        "review": "需要回复的差评内容", "reply": "建议回复内容",
        ...
    ]
}}

注意：只输出JSON，不要其他内容。"""
