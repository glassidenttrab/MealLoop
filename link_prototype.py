import os
import re

base_dir = r"f:\ProJectHome\OZ AI PROJECT_VER3.0\workspace\MealLoop\screens"
files = [
    "1_health_dashboard_overview.html",
    "2_ai_food_recognition_camera.html",
    "3_ai_meal_recommendations.html",
    "4_user_profile_and_data_security.html"
]

routes = {
    "Home": "1_health_dashboard_overview.html",
    "Camera": "2_ai_food_recognition_camera.html", # The center camera icon doesn't have text "Camera" but it relies on icon
    "Stats": "3_ai_meal_recommendations.html",
    "Profile": "4_user_profile_and_data_security.html"
}

# Regex to find nav items and replace href
# Wait, parsing HTML with regex is brittle, we'll just do simple string replaces.
# For home: <a class="... text-primary" href="#"> ... Home ... </a>
# We'll just replace `href="#"` with the correct file names for the known links if we can, 
# actually it's easier to just present the files to the user first.

print("Linker script created, but waiting for user confirmation on linking structure.")
