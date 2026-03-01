#!/usr/bin/env python3
import json

# 读取文件
print("读取数据文件...")
with open('/Users/apple/AI/claude/server/data/import_template.json', 'r', encoding='utf-8') as f:
    content = f.read()

# 移除所有换行符和空格，只保留必要的
# 将 "]\n\n[" 替换为 ","
content = content.replace(']\n\n[', ',\n  ')

# 尝试解析
try:
    data = json.loads(content)
    print(f"✓ JSON 解析成功")
    print(f"✓ 共 {len(data)} 条记录")

    # 验证格式
    if len(data) > 0 and 'char' in data[0]:
        print(f"✓ 数据格式正确")
        print(f"  第一条: {data[0].get('char')} - {data[0].get('pinyin')}")
        print(f"  最后一条: {data[-1].get('char')} - {data[-1].get('pinyin')}")

        # 写回文件
        with open('/Users/apple/AI/claude/server/data/import_template.json', 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

        print("✓ 文件已修复")
    else:
        print(f"✗ 数据格式不正确")

except json.JSONDecodeError as e:
    print(f"✗ JSON 解析错误: {e}")
    print(f"✗ 错误位置: line {e.lineno}, column {e.colno}")

    # 尝试显示错误附近的内容
    lines = content.split('\n')
    if e.lineno and e.lineno <= len(lines):
        print(f"\n错误附近的内容 (行 {e.lineno}):")
        start = max(0, e.lineno - 5)
        end = min(len(lines), e.lineno + 5)
        for i in range(start, end):
            print(f"  {i+1}: {lines[i][:80]}")
