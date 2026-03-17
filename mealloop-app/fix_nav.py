import os
import re

dir_path = r"f:\ProJectHome\OZ AI PROJECT_VER3.0\workspace\MealLoop\mealloop-app\src\components"

# 1. Update Home.jsx
with open(os.path.join(dir_path, "Home.jsx"), "r", encoding="utf-8") as f:
    text = f.read()
if "import BottomNav" not in text:
    text = text.replace("import React from 'react';", "import React from 'react';\nimport BottomNav from './BottomNav';")
text = re.sub(r'<nav className="absolute bottom-0 w-full.*?</nav>', '<BottomNav current="Home" setScreen={setScreen} />', text, flags=re.DOTALL)
text = re.sub(r'<button className="p-2 rounded-full[^>]*>.*?notifications.*?<\/button>', '<button className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300" onClick={() => setScreen("Notifications")}><span className="material-symbols-outlined text-[24px]">notifications</span></button>', text, flags=re.DOTALL)
# Profile click
text = re.sub(r'(<div className="w-full h-full bg-cover bg-center" data-alt="User profile portrait smiling softly".*?)(style=.*?>)(</div>)', r'\1 onClick={() => setScreen("Profile")} className="w-full h-full bg-cover bg-center cursor-pointer" \2\3', text)
with open(os.path.join(dir_path, "Home.jsx"), "w", encoding="utf-8") as f:
    f.write(text)

# 2. Update Recommendations.jsx
with open(os.path.join(dir_path, "Recommendations.jsx"), "r", encoding="utf-8") as f:
    text = f.read()
if "import BottomNav" not in text:
    text = text.replace("import React from 'react';", "import React from 'react';\nimport BottomNav from './BottomNav';")
text = re.sub(r'<div className="flex gap-2 border-t.*?</div>\s*</div>', '</div>\n<BottomNav current="Recommendations" setScreen={setScreen} />\n</div>', text, flags=re.DOTALL)
text = text.replace('<div className="text-slate-900 dark:text-slate-100 flex size-10 shrink-0 items-center justify-center cursor-pointer">', '<div className="text-slate-900 dark:text-slate-100 flex size-10 shrink-0 items-center justify-center cursor-pointer" onClick={() => setScreen("Home")}>')
with open(os.path.join(dir_path, "Recommendations.jsx"), "w", encoding="utf-8") as f:
    f.write(text)

# 3. Update Profile.jsx
with open(os.path.join(dir_path, "Profile.jsx"), "r", encoding="utf-8") as f:
    text = f.read()
if "import BottomNav" not in text:
    text = text.replace("import React from 'react';", "import React from 'react';\nimport BottomNav from './BottomNav';")
text = re.sub(r'<nav className="absolute bottom-0 w-full.*?</nav>', '<BottomNav current="Profile" setScreen={setScreen} />', text, flags=re.DOTALL)
text = text.replace('<button className="size-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm border border-slate-100 dark:border-slate-800">', '<button onClick={() => setScreen("Home")} className="size-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm border border-slate-100 dark:border-slate-800">')
with open(os.path.join(dir_path, "Profile.jsx"), "w", encoding="utf-8") as f:
    f.write(text)

print("Nav updates applied.")
