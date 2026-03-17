
import os
import google.generativeai as genai
import json

# API 키 설정
api_key = "AIzaSyCRHJ840k_LeN8vsRU-K_mdCLiti2N00JA"
genai.configure(api_key=api_key)

def test_gemini_vision():
    image_path = "./public/test_meal.png"
    
    if not os.path.exists(image_path):
        print(f"ERROR: Image not found at {os.path.abspath(image_path)}")
        return False

    with open(image_path, "rb") as f:
        image_data = f.read()
        
    print(f"Image loaded: {len(image_data)} bytes")
    # UPDATED TO GEMINI 2.0 FLASH PROBABLY
    model = genai.GenerativeModel("models/gemini-2.0-flash")
    
    prompt = """
    Analyze this image of a meal. Identify the individual food items, estimate their calories (kcal).
    Return ONLY a perfectly formatted JSON object with no markdown backticks, no markdown formatting at all.
    Format schema:
    {
        "items": [
            { "name": "Food Name", "kcal": 250, "top": "30%", "left": "40%" }
        ],
        "totalKcal": 250
    }
    """
    
    image_part = {
        "mime_type": "image/png",
        "data": image_data
    }
    
    try:
        print("Sending request to Gemini...")
        response = model.generate_content([prompt, image_part])
        text = response.text.strip()
        
        # Robust JSON cleaning
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()
        
        print("--- AI RESPONSE ---")
        print(text)
        print("-------------------")
        
        # Parse and check
        data = json.loads(text)
        print(f"SUCCESS: Total Calories identified: {data.get('totalKcal')} kcal")
        return True
    except Exception as e:
        print(f"ERROR: {str(e)}")
        return False

if __name__ == "__main__":
    test_gemini_vision()
