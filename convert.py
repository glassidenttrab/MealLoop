import os
from bs4 import BeautifulSoup
import re

base_dir = r"f:\ProJectHome\OZ AI PROJECT_VER3.0\workspace\MealLoop\screens"
out_dir = r"f:\ProJectHome\OZ AI PROJECT_VER3.0\workspace\MealLoop\mealloop-app\src\components"
os.makedirs(out_dir, exist_ok=True)

files = {
    "Home": "1_health_dashboard_overview.html",
    "Camera": "2_ai_food_recognition_camera.html",
    "Recommendations": "3_ai_meal_recommendations.html",
    "Profile": "4_user_profile_and_data_security.html"
}

def jsx_attr(name):
    # Converts attributes like stroke-dasharray to strokeDasharray
    if name == 'class':
        return 'className'
    if name == 'for':
        return 'htmlFor'
    if '-' in name and not name.startswith('data-') and not name.startswith('aria-'):
        parts = name.split('-')
        return parts[0] + ''.join(x.capitalize() for x in parts[1:])
    # SVG specific camel case
    if name in ['viewbox', 'preserveaspectratio', 'lineargradient']:
        return {'viewbox': 'viewBox', 'preserveaspectratio': 'preserveAspectRatio', 'lineargradient': 'linearGradient'}[name]
    return name

for compName, htmlFile in files.items():
    filePath = os.path.join(base_dir, htmlFile)
    with open(filePath, "r", encoding="utf-8") as f:
        soup = BeautifulSoup(f, "html.parser")
    
    # Extract the main app container (the <div ... max-w-[430px] ...>)
    # By searching class list
    app_containers = soup.select("body > div.max-w-\\[430px\\]")
    if not app_containers:
        app_containers = [soup.body.find('div')] # fallback
        
    if not app_containers:
        continue
    
    app = app_containers[0]
    
    # Modify navigations to use a prop callback `setScreen`
    nav = app.find("nav")
    if nav:
        links = nav.find_all("a")
        for a in links:
            text_span = a.find_all("span")
            if text_span and len(text_span) > 1:
                label = text_span[1].text.strip()
                if label == "Plan": label = "Recommendations"
                if label == "Stats": label = "Recommendations"
                # React onClick
                a['onClick'] = f"{{() => setScreen('{label}')}}"
                a['className'] = a.get('class', []) + ['cursor-pointer']
                if 'href' in a.attrs: del a['href']
                
        # Camera button
        cam_btns = nav.find_all("button")
        for btn in cam_btns:
            btn['onClick'] = "{() => setScreen('Camera')}"
    
    # Back buttons or other camera interactions in the Camera/Recommendations?
    # Replace all style="background-image: url('...')" with style={{backgroundImage: "url('...')"}}
    # BS4 extracts inline styles as a string.
    
    
    html_str = str(app)
    
    # Remove HTML comments
    html_str = re.sub(r'<!--(.*?)-->', r'{/* \1 */}', html_str, flags=re.DOTALL)
    
    # Regex fixes for React JSX:
    # 1. replace class= with className=
    html_str = re.sub(r'\bclass=', 'className=', html_str)
    # 2. replace viewBox
    html_str = re.sub(r'\bviewbox=', 'viewBox=', html_str)
    html_str = re.sub(r'\bpreserveaspectratio=', 'preserveAspectRatio=', html_str)
    # 3. dash-case attributes to camelCase
    p = re.compile(r'\b([a-z]+-[a-z]+)=')
    def attr_repl(match):
        attr = match.group(1)
        if attr.startswith('data-') or attr.startswith('aria-'): return match.group(0)
        parts = attr.split('-')
        return parts[0] + ''.join(x.capitalize() for x in parts[1:]) + '='
    html_str = p.sub(attr_repl, html_str)
    
    # 4. Input self closing
    # html.parser leaves void elements unclosed. We just need to close them.
    for tag in ['input', 'img', 'br', 'hr']:
        # This regex adds /> to the end of the void tag if it doesn't have it
        html_str = re.sub(fr'(<{tag}[^>]*)(?<!/)>', r'\1 />', html_str)
    
    # 5. Inline styles converting
    # style="background-image: url('...');" -> style={{backgroundImage: "url('...')"}}
    # This might be tricky via regex, so let's do a basic conversion:
    def style_repl(match):
        style_content = match.group(1)
        # Parse basic CSS
        rules = [r for r in style_content.split(';') if ':' in r]
        jsx_rules = []
        for r in rules:
            k, v = r.split(':', 1)
            k = k.strip()
            v = v.strip()
            # camel case key
            parts = k.split('-')
            k_camel = parts[0] + ''.join(x.capitalize() for x in parts[1:])
            # escape single quotes inside if any
            v = v.replace("'", '"')
            jsx_rules.append(f"{k_camel}: '{v}'")
        return 'style={{' + ', '.join(jsx_rules) + '}}'
    
    html_str = re.sub(r'style="([^"]*)"', style_repl, html_str)
    
    # fix <lineargradient> -> <linearGradient>
    html_str = html_str.replace('<lineargradient', '<linearGradient')
    html_str = html_str.replace('</lineargradient', '</linearGradient')
    
    # Some other fixes
    html_str = html_str.replace('onclick="', 'onClick="') # Although we did replace earlier
    
    # Build component
    jsx_code = f"""import React from 'react';

export default function {compName}({{ setScreen }}) {{
    return (
        {html_str}
    );
}}
"""
    # Fix the double quotes in onClick if we injected string {() => setScreen('Home')}
    jsx_code = jsx_code.replace('onClick="{() => setScreen(', "onClick={() => setScreen(")
    jsx_code = jsx_code.replace('})}"', '})}')

    out_file = os.path.join(out_dir, f"{compName}.jsx")
    with open(out_file, "w", encoding="utf-8") as f:
        f.write(jsx_code)

print("Conversion to React components completed.")
