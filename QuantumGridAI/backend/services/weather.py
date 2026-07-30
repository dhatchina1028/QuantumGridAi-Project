import os
import random
import math
from datetime import datetime


def get_weather_data(city: str = "New York"):
    api_key = os.getenv("WEATHER_API_KEY", "")
    if api_key:
        try:
            import httpx
            resp = httpx.get(
                f"https://api.weatherapi.com/v1/current.json?key={api_key}&q={city}",
                timeout=10,
            )
            if resp.status_code == 200:
                data = resp.json()
                current = data["current"]
                return {
                    "temperature": current["temp_c"],
                    "humidity": current["humidity"],
                    "condition": current["condition"]["text"],
                    "wind_speed": current["wind_kph"],
                }
        except Exception:
            pass

    now = datetime.now()
    hour = now.hour
    day_of_year = now.timetuple().tm_yday
    base_temp = 15 + 15 * math.sin(2 * math.pi * (day_of_year - 80) / 365)
    temp_variation = 5 * math.sin(2 * math.pi * hour / 24)
    temperature = round(base_temp + temp_variation + random.uniform(-2, 2), 1)
    humidity = round(55 + 20 * math.sin(2 * math.pi * (day_of_year - 150) / 365) + random.uniform(-5, 5), 1)

    conditions = ["Sunny", "Cloudy", "Partly cloudy", "Clear", "Rainy"]
    condition = random.choice(conditions)

    return {
        "temperature": temperature,
        "humidity": humidity,
        "condition": condition,
        "wind_speed": round(random.uniform(5, 30), 1),
    }
