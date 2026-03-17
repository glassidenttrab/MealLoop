import os
import re

dir_path = r"f:\ProJectHome\OZ AI PROJECT_VER3.0\workspace\MealLoop\mealloop-app\src\components"

for filename in os.listdir(dir_path):
    if filename.endswith(".jsx"):
        filepath = os.path.join(dir_path, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            text = f.read()

        # Fix style='background-image: url("...");' to style={{backgroundImage: "url('...')"}}
        def replace_style(match):
            style_content = match.group(1)
            # Find the url content
            url_match = re.search(r'url\((.*?)\)', style_content)
            if url_match:
                url_val = url_match.group(1).strip('"\'')
                return f'style={{ {{ backgroundImage: `url("{url_val}")` }} }}'
            return match.group(0)
            
        new_text = re.sub(r'style=\'(background-image: url\([^)]+\);?)\'', replace_style, text)
        new_text = re.sub(r'style="(background-image: url\([^)]+\);?)"', replace_style, new_text)
        
        # In case we have leftover onClick="{() => ...}" strings from convert.py
        new_text = re.sub(r'onClick="\{\(\) =&gt; ([^\}]+)\}"', r'onClick={() => \1}', new_text)
        new_text = re.sub(r'onClick="\{\(\) => ([^\}]+)\}"', r'onClick={() => \1}', new_text)

        if new_text != text:
             with open(filepath, "w", encoding="utf-8") as f:
                 f.write(new_text)
             print(f"Fixed {filename}")

print("Done fixing JSX.")
