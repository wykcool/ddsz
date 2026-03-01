#!/usr/bin/env python3
import json
import re

# 读取文件
print("读取数据文件...")
with open('/Users/apple/AI/claude/server/data/import_template.json', 'r', encoding='utf-8') as f:
    content = f.read()

# 匹配所有 JSON 数组块
# 查找所有 [... {...}, {...} ...] 的模式
array_pattern = r'\[\s*\{.*?\}\s*\]'

# 使用更简单的方法：找到所有的数组
arrays = []
# 移除所有空白，便于处理
cleaned = re.sub(r'\s+', ' ', content)

# 查找所有 [ ... ] 块
matches = re.finditer(r'\[.*?\]', cleaned, re.DOTALL)
for match in matches:
    try:
        arr = json.loads(match.group())
        if isinstance(arr, list) and len(arr) > 0:
            arrays.append(arr)
    except:
        pass

print(f"找到 {len(arrays)} 个数组块")
total_records = sum(len(arr) for arr in arrays)
print(f"总记录数: {total_records}")

# 合并所有数组
merged_data = []
for arr in arrays:
    merged_data.extend(arr)

print(f"合并后共 {len(merged_data)} 条记录")

# 写回文件
output_path = '/Users/apple/AI/claude/server/data/import_template.json'
print(f"写入文件: {output_path}")

with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(merged_data, f, ensure_ascii=False, indent=2)

print("✓ 文件已修复")
