import os
from bs4 import BeautifulSoup

base_dir = r"f:\ProJectHome\OZ AI PROJECT_VER3.0\workspace\MealLoop\screens"
files = {
    "home": "1_health_dashboard_overview.html",
    "camera": "2_ai_food_recognition_camera.html",
    "plan": "3_ai_meal_recommendations.html",
    "stats": "3_ai_meal_recommendations.html",  # Reusing for now
    "profile": "4_user_profile_and_data_security.html"
}

for filename in files.values():
    filepath = os.path.join(base_dir, filename)
    with open(filepath, "r", encoding="utf-8") as f:
        soup = BeautifulSoup(f, "html.parser")
    
    # Bottom Nav
    nav = soup.find("nav")
    if nav:
        # Update normal links
        links = nav.find_all("a")
        for a in links:
            text_span = a.find_all("span")
            if text_span and len(text_span) > 1:
                label = text_span[1].text.strip().lower()
                if label in files:
                    a["href"] = files[label]
        
        # Update camera button
        cam_btns = nav.find_all("button")
        for btn in cam_btns:
            icon = btn.find("span", class_="material-symbols-outlined")
            if icon and "photo_camera" in icon.text:
                btn["onclick"] = f"window.location.href='{files['camera']}'"

    # Save
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(str(soup))

print("Linking complete!")
