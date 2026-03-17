import os
import urllib.request

base_dir = r"f:\ProJectHome\OZ AI PROJECT_VER3.0\workspace\MealLoop\screens"
os.makedirs(base_dir, exist_ok=True)

downloads = [
    {
        "name": "1_health_dashboard_overview",
        "img_url": "https://lh3.googleusercontent.com/aida/AOfcidXUwW0PW8VNxi3BURZ7RumW6icgxHqW3umNlzZQfZYZH_LPW2B3NWTvNpIGz79W--bYywTeDcDovmmBEkkwDh8udIy23NVZOwSBNUvIP5vTVCVuVDqOLy737s9waiaVPev19taazuVyitvLy3b-tgwWFUQuV12XANg_ir5un6RR65PvR-bt87O3Q57nwy9jnkKI7jVN3cFUy1zA5KpiqBZRCW3d5u_K9ZKW0sLxQHJ14hzz-0cQdZ1fZrcI",
        "html_url": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzdjZjVhMWMxYjI2YjRhYTM5NGM5NzdkZmI3N2FmZjZjEgsSBxCwz-6HzhkYAZIBJAoKcHJvamVjdF9pZBIWQhQxMjM0MTczMTExNTE1MTEzOTk4OA&filename=&opi=89354086"
    },
    {
        "name": "2_ai_food_recognition_camera",
        "img_url": "https://lh3.googleusercontent.com/aida/AOfcidWW1z5LY-v2ln8tdgaPZxUzGpm4UlEKf52SGSZZe5nqVicoeXTEwCze3-jBreeGlI6Ub2hsuLhUp5dPBBRqTpypSB1wPxNVpiTQZmWsmQxDoF7RiMPDTrEX0m7SF411bZE38otuV1c_TOpYfC4uybXZisE7Gim29WzJGB5tTQUIiWT3Ek7Z5mqJhjeRlonxCor75icQl2vSRH9HbjeV02-VC-IoIvCfTuWsH2JVxyZPuEikPKWUj82m_ygX",
        "html_url": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2Y1NTY1YmExNDVmNTRhNmViNzc3NDQwZjk2OWYxZjRkEgsSBxCwz-6HzhkYAZIBJAoKcHJvamVjdF9pZBIWQhQxMjM0MTczMTExNTE1MTEzOTk4OA&filename=&opi=89354086"
    },
    {
        "name": "3_ai_meal_recommendations",
        "img_url": "https://lh3.googleusercontent.com/aida/AOfcidW-PKi-VdVbLKeIr3jV1FF60q5YqwDSboRTXGZLH7U9Mv1rjTqhtIRdrxl-nPpFVqQWp2FdrQsXl243ftn27DIfNzB3Z3GqzP2D1YiBcM-Kx-6F74GTALdW7Nj2Tb3vtRbB4R0RlmYD6RrqMqjq7pwQNgWfNbsBwxodG6frOKtxLgovLlgWElFMP1x-cxIsZcABh55OeMrLtyHQz-ErNZW-MCflasOLUr78NQS7rdxQqilU4jDnpkfOCGA",
        "html_url": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2YzNGYzZWI0OTUxNDQ5NDQ4YTYyYWY1MTljMTM2ZWE2EgsSBxCwz-6HzhkYAZIBJAoKcHJvamVjdF9pZBIWQhQxMjM0MTczMTExNTE1MTEzOTk4OA&filename=&opi=89354086"
    },
    {
        "name": "4_user_profile_and_data_security",
        "img_url": "https://lh3.googleusercontent.com/aida/AOfcidW455Wtq24ckCzR4EBGh7h8Z7urAKjATGKyrLdgRXd1eb7h-UoZOZ-v9_lTM0IWLrkaWdL4ibbprAQ6w7CAdk0v9MxtRGxryXUfa_kQIgLBJ8sI_llLjCmhXrbEaLh3ZIdt-V8cFjjHeuXrN9A8R5OMQ6hFJBfIRFBv9CNBRzEoukTO5iyGlMAmA4f4vaNADqytSYEZKrWHvNyH_Jnsdkr76aIZ97gnJWMpJsUSJU6LhLmZDQDu91i1AlzX",
        "html_url": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2UzNDcyOTliMDk1MzRjNTg5NjZhMGQ1YzNiOTU1NjVkEgsSBxCwz-6HzhkYAZIBJAoKcHJvamVjdF9pZBIWQhQxMjM0MTczMTExNTE1MTEzOTk4OA&filename=&opi=89354086"
    }
]

import time

for d in downloads:
    print(f"Downloading {d['name']}...")
    img_path = os.path.join(base_dir, f"{d['name']}.png")
    html_path = os.path.join(base_dir, f"{d['name']}.html")
    
    for _ in range(3):
        try:
            req = urllib.request.Request(d['img_url'], headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as response, open(img_path, 'wb') as out_file:
                out_file.write(response.read())
            break
        except urllib.error.HTTPError as e:
            if e.code == 429:
                print("Rate limited, sleepy...")
                time.sleep(2)
            else:
                raise e

    for _ in range(3):
        try:
            req = urllib.request.Request(d['html_url'], headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as response, open(html_path, 'wb') as out_file:
                out_file.write(response.read())
            break
        except urllib.error.HTTPError as e:
            if e.code == 429:
                print("Rate limited, sleepy...")
                time.sleep(2)
            else:
                raise e
    time.sleep(1)

print("Done!")
