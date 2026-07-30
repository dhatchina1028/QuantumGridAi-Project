import sys, os, random, math
from datetime import datetime, timedelta

sys.path.insert(0, os.path.dirname(__file__))

from db.database import init_db, SessionLocal
from models.models import User, ElectricityUsage, EnergyData, InverterData, VoltageReading, ChatHistory, Simulation, Forecast, Bill, Recommendation, History
from auth.jwt import get_password_hash

random.seed(42)
np = random

INDIAN_CITIES = [
    ("Mumbai", "Maharashtra"), ("Delhi", "Delhi"), ("Bengaluru", "Karnataka"),
    ("Chennai", "Tamil Nadu"), ("Hyderabad", "Telangana"), ("Kolkata", "West Bengal"),
    ("Pune", "Maharashtra"), ("Ahmedabad", "Gujarat"), ("Jaipur", "Rajasthan"),
    ("Lucknow", "Uttar Pradesh"), ("Surat", "Gujarat"), ("Kochi", "Kerala"),
    ("Bhopal", "Madhya Pradesh"), ("Chandigarh", "Punjab"), ("Nagpur", "Maharashtra"),
    ("Indore", "Madhya Pradesh"), ("Visakhapatnam", "Andhra Pradesh"),
    ("Patna", "Bihar"), ("Vadodara", "Gujarat"), ("Coimbatore", "Tamil Nadu"),
    ("Thiruvananthapuram", "Kerala"), ("Guwahati", "Assam"),
]

ELECTRICITY_PROVIDERS = [
    ("TNEB", "Tamil Nadu"), ("BESCOM", "Karnataka"), ("MSEDCL", "Maharashtra"),
    ("KSEB", "Kerala"), ("TSSPDCL", "Telangana"), ("APSPDCL", "Andhra Pradesh"),
    ("CESC", "West Bengal"), ("TPDDL", "Delhi"), ("MGVCL", "Gujarat"),
    ("UPPCL", "Uttar Pradesh"), ("WBSEDCL", "West Bengal"), ("DHBVN", "Haryana"),
    ("NBPDCL", "Bihar"), ("JSEB", "Jharkhand"), ("AEC", "Assam"),
]

HOUSE_TYPES = ["Apartment", "Independent House", "Villa", "Duplex"]
POWER_BACKUP_TYPES = ["No Backup", "Inverter", "Solar + Inverter", "Generator"]

DEMO_USERS = [
    {"name": "Aarav Sharma", "email": "aarav.sharma@test.com", "password": "aarav123", "city": "Mumbai", "state": "Maharashtra", "provider": "MSEDCL", "house_type": "Apartment", "family_members": 4, "monthly_usage": 240, "tariff": 7.00, "backup": "Inverter"},
    {"name": "Priya Patel", "email": "priya.patel@test.com", "password": "priya123", "city": "Ahmedabad", "state": "Gujarat", "provider": "MGVCL", "house_type": "Villa", "family_members": 5, "monthly_usage": 620, "tariff": 6.80, "backup": "Solar + Inverter"},
    {"name": "Rajesh Kumar", "email": "rajesh.kumar@test.com", "password": "rajesh123", "city": "Delhi", "state": "Delhi", "provider": "TPDDL", "house_type": "Independent House", "family_members": 6, "monthly_usage": 410, "tariff": 6.00, "backup": "Inverter"},
    {"name": "Lakshmi Iyer", "email": "lakshmi.iyer@test.com", "password": "lakshmi123", "city": "Chennai", "state": "Tamil Nadu", "provider": "TNEB", "house_type": "Apartment", "family_members": 3, "monthly_usage": 180, "tariff": 8.15, "backup": "No Backup"},
    {"name": "Karthik Reddy", "email": "karthik.reddy@test.com", "password": "karthik123", "city": "Hyderabad", "state": "Telangana", "provider": "TSSPDCL", "house_type": "Independent House", "family_members": 4, "monthly_usage": 380, "tariff": 7.50, "backup": "Inverter"},
    {"name": "Ananya Das", "email": "ananya.das@test.com", "password": "ananya123", "city": "Kolkata", "state": "West Bengal", "provider": "CESC", "house_type": "Apartment", "family_members": 3, "monthly_usage": 200, "tariff": 6.80, "backup": "No Backup"},
    {"name": "Vikram Singh", "email": "vikram.singh@test.com", "password": "vikram123", "city": "Jaipur", "state": "Rajasthan", "provider": "DHBVN", "house_type": "Villa", "family_members": 5, "monthly_usage": 580, "tariff": 7.20, "backup": "Solar + Inverter"},
    {"name": "Sneha Joshi", "email": "sneha.joshi@test.com", "password": "sneha123", "city": "Pune", "state": "Maharashtra", "provider": "MSEDCL", "house_type": "Apartment", "family_members": 2, "monthly_usage": 150, "tariff": 6.50, "backup": "Inverter"},
    {"name": "Arun Nair", "email": "arun.nair@test.com", "password": "arun123", "city": "Kochi", "state": "Kerala", "provider": "KSEB", "house_type": "Independent House", "family_members": 4, "monthly_usage": 320, "tariff": 5.35, "backup": "Inverter"},
    {"name": "Deepika Gupta", "email": "deepika.gupta@test.com", "password": "deepika123", "city": "Lucknow", "state": "Uttar Pradesh", "provider": "UPPCL", "house_type": "Apartment", "family_members": 4, "monthly_usage": 260, "tariff": 5.50, "backup": "No Backup"},
    {"name": "Rohit Verma", "email": "rohit.verma@test.com", "password": "rohit123", "city": "Bengaluru", "state": "Karnataka", "provider": "BESCOM", "house_type": "Villa", "family_members": 3, "monthly_usage": 490, "tariff": 7.90, "backup": "Solar + Inverter"},
    {"name": "Meera Choudhury", "email": "meera.choudhury@test.com", "password": "meera123", "city": "Surat", "state": "Gujarat", "provider": "MGVCL", "house_type": "Independent House", "family_members": 5, "monthly_usage": 430, "tariff": 6.20, "backup": "Inverter"},
    {"name": "Aditya Malhotra", "email": "aditya.mal@test.com", "password": "aditya123", "city": "Nagpur", "state": "Maharashtra", "provider": "MSEDCL", "house_type": "Apartment", "family_members": 2, "monthly_usage": 130, "tariff": 6.00, "backup": "No Backup"},
    {"name": "Kavita Rao", "email": "kavita.rao@test.com", "password": "kavita123", "city": "Visakhapatnam", "state": "Andhra Pradesh", "provider": "APSPDCL", "house_type": "Independent House", "family_members": 4, "monthly_usage": 350, "tariff": 6.80, "backup": "Inverter"},
    {"name": "Suresh Menon", "email": "suresh.menon@test.com", "password": "suresh123", "city": "Thiruvananthapuram", "state": "Kerala", "provider": "KSEB", "house_type": "Villa", "family_members": 3, "monthly_usage": 510, "tariff": 7.60, "backup": "Solar + Inverter"},
    {"name": "Neha Agarwal", "email": "neha.agarwal@test.com", "password": "neha123", "city": "Indore", "state": "Madhya Pradesh", "provider": "UPPCL", "house_type": "Apartment", "family_members": 3, "monthly_usage": 210, "tariff": 5.80, "backup": "Inverter"},
    {"name": "Rahul Deshmukh", "email": "rahul.desh@test.com", "password": "rahul123", "city": "Bhopal", "state": "Madhya Pradesh", "provider": "UPPCL", "house_type": "Independent House", "family_members": 5, "monthly_usage": 400, "tariff": 6.00, "backup": "Inverter"},
    {"name": "Pooja Saxena", "email": "pooja.saxena@test.com", "password": "pooja123", "city": "Chandigarh", "state": "Punjab", "provider": "DHBVN", "house_type": "Apartment", "family_members": 2, "monthly_usage": 140, "tariff": 5.50, "backup": "No Backup"},
    {"name": "Amitabh Sinha", "email": "amitabh.sinha@test.com", "password": "amitabh123", "city": "Patna", "state": "Bihar", "provider": "NBPDCL", "house_type": "Independent House", "family_members": 6, "monthly_usage": 280, "tariff": 5.20, "backup": "Inverter"},
    {"name": "Divya Krishnan", "email": "divya.krishnan@test.com", "password": "divya123", "city": "Coimbatore", "state": "Tamil Nadu", "provider": "TNEB", "house_type": "Apartment", "family_members": 3, "monthly_usage": 220, "tariff": 8.15, "backup": "No Backup"},
    {"name": "Farhan Qureshi", "email": "farhan.qureshi@test.com", "password": "farhan123", "city": "Vadodara", "state": "Gujarat", "provider": "MGVCL", "house_type": "Villa", "family_members": 4, "monthly_usage": 550, "tariff": 7.00, "backup": "Solar + Inverter"},
    {"name": "Gauri Patil", "email": "gauri.patil@test.com", "password": "gauri123", "city": "Mumbai", "state": "Maharashtra", "provider": "MSEDCL", "house_type": "Apartment", "family_members": 2, "monthly_usage": 110, "tariff": 5.80, "backup": "No Backup"},
    {"name": "Hari Chandrasekhar", "email": "hari.chandra@test.com", "password": "hari123", "city": "Chennai", "state": "Tamil Nadu", "provider": "TNEB", "house_type": "Independent House", "family_members": 4, "monthly_usage": 460, "tariff": 9.35, "backup": "Inverter"},
    {"name": "Isha Bhatt", "email": "isha.bhatt@test.com", "password": "isha123", "city": "Bengaluru", "state": "Karnataka", "provider": "BESCOM", "house_type": "Apartment", "family_members": 1, "monthly_usage": 90, "tariff": 6.00, "backup": "No Backup"},
    {"name": "Ayesha Amren", "email": "ayesha.amren@test.com", "password": "ayesha123", "city": "Kannur", "state": "Kerala", "provider": "KSEB", "house_type": "Independent House", "family_members": 4, "monthly_usage": 290, "tariff": 5.35, "backup": "Inverter"},
]

def hour_factor(h):
    factors = [0.4,0.35,0.3,0.3,0.35,0.5,0.7,0.85,0.9,0.95,0.95,1.0,
               0.9,0.85,0.8,0.85,0.9,1.0,1.05,1.0,0.9,0.8,0.7,0.55]
    return factors[h % 24]

def season_factor(d):
    m = d.month
    if m in (3,4,5): return 1.3
    if m in (6,7,8,9): return 1.15
    if m in (10,11): return 1.05
    return 1.2

def generate_consumption_for_user(u, base_daily, d, samples):
    sf = season_factor(d)
    day_type = 0.85 if d.weekday() >= 5 else 1.0
    daily_kwh = base_daily * sf * day_type * random.uniform(0.85, 1.15)
    hours = sorted(random.sample(range(6, 23), samples))
    records = []
    for h in hours:
        hf = hour_factor(h)
        noise = random.uniform(0.85, 1.15)
        cons = round(daily_kwh / samples * hf * noise, 2)
        temp = round(random.uniform(28, 42) if sf > 1.2 else random.uniform(18, 32), 1)
        hum = round(random.uniform(40, 85), 1)
        records.append({
            "date": d.strftime("%Y-%m-%d"),
            "time": f"{h:02d}:{random.randint(0,59):02d}",
            "consumption": cons,
            "temperature": temp,
            "humidity": hum,
        })
    return records

def generate_voltage_readings(u, end, days=14):
    readings = []
    for i in range(days):
        d = end - timedelta(days=i)
        date_str = d.strftime("%Y-%m-%d")
        for h in range(6, 18):
            volt = round(random.gauss(230, 12), 1)
            is_abnormal = volt < 210 or volt > 250
            risk = "High" if is_abnormal else ("Low" if volt < 215 or volt > 245 else "Normal")
            readings.append({
                "voltage": volt,
                "grid_frequency": round(random.uniform(49.5, 50.5), 2),
                "current_load": round(random.uniform(1.5, 9.0), 1),
                "time_of_day": f"{date_str}T{h:02d}:00:00",
                "transformer_region": random.choice(["Zone-A", "Zone-B", "Zone-C"]),
                "is_abnormal": is_abnormal,
                "risk_level": risk,
            })
    return readings

def generate_chat_history(u):
    chats = [
        ("What's my current electricity consumption?",
         f"Your current consumption is approximately {u['monthly_usage'] / 30:.0f} kWh per day. In {u['city']}, with {u['provider']} tariff of ₹{u['tariff']}/kWh, you're spending about ₹{u['monthly_usage'] * u['tariff']:.0f} per month."),
        ("How can I reduce my electricity bill?",
         f"Based on your {u['house_type']} in {u['city']}, switching to 5-star rated appliances and LED lighting could reduce your bill by 15-20%. Consider shifting heavy loads like water heaters to off-peak hours (9 PM - 6 AM) when tariffs are lower."),
        ("Tell me about solar panels",
         f"With {u['city']} receiving excellent solar radiation, installing a 3kW solar system could save you ₹{(u['monthly_usage'] * u['tariff'] * 0.6):.0f} per month. Your {u['house_type']} is well-suited for rooftop solar installation."),
        ("Compare my usage with similar homes",
         f"Average consumption for a {u['family_members']}-member {u['house_type']} in {u['city']} is {(u['monthly_usage'] * random.uniform(0.85, 1.15)):.0f} kWh. Your monthly usage of {u['monthly_usage']} kWh is {'above' if u['monthly_usage'] > 1000 else 'below'} average."),
        ("What is Quantum Grid AI?",
         "Quantum Grid AI uses PennyLane quantum circuits to optimize feature selection for electricity demand forecasting. The quantum layer processes consumption patterns through rotation gates and entanglement, improving LSTM prediction accuracy by up to 12%."),
    ]
    return chats

def generate_simulations(u):
    base = u["monthly_usage"] / 30
    scenarios = [
        ("Normal Day", 1.0, 0),
        ("Summer Peak", 1.6, 0),
        ("Heavy Rain", 0.85, 0),
        ("Festival Season", 1.4, 0),
        ("High EV Charging", 1.5, 0),
        ("Transformer Fault", 0.7, 1),
    ]
    sims = []
    for sn, mult, fault_idx in scenarios:
        sims.append({
            "scenario": sn,
            "predicted_demand": round(base * mult, 2),
            "estimated_bill": round(base * mult * u["tariff"] * 30, 2),
            "peak_demand": round(base * mult * 1.5, 2),
            "savings": round(random.uniform(150, 900), 2),
        })
    return sims

def main():
    init_db()
    db = SessionLocal()

    existing_emails = {row[0] for row in db.query(User.email).filter(User.email.in_([u["email"] for u in DEMO_USERS])).all()}
    new_users = [u for u in DEMO_USERS if u["email"] not in existing_emails]
    if not new_users:
        print("All demo users already exist. Skipping.")
        db.close()
        return
    print(f"Found {len(new_users)} new user(s) to seed (skipping {len(DEMO_USERS) - len(new_users)} existing).")

    for u in new_users:
        user = User(
            name=u["name"],
            email=u["email"],
            hashed_password=get_password_hash(u["password"]),
            country="India",
            house_type=u["house_type"],
            family_members=u["family_members"],
            monthly_usage=u["monthly_usage"],
            electricity_tariff=u["tariff"],
            power_backup=u["backup"],
        )
        db.add(user)
        db.flush()

        base_daily = (u["monthly_usage"] / 30) * 0.85
        start = datetime(2026, 5, 1)
        end = datetime(2026, 7, 29)
        total_days = (end - start).days + 1

        print(f"Seeding {user.name} ({user.email}) - {u['city']}, {u['state']} ({u['provider']})...")

        # --- ElectricityUsage (3-5 readings per day) ---
        usage_count = 0
        for i in range(total_days):
            d = start + timedelta(days=i)
            samples = random.choices([3,4,5], weights=[0.3,0.5,0.2])[0]
            records = generate_consumption_for_user(u, base_daily, d, samples)
            for r in records:
                db.add(ElectricityUsage(
                    user_id=user.id, date=r["date"], time=r["time"],
                    consumption=r["consumption"], temperature=r["temperature"],
                    humidity=r["humidity"],
                ))
                usage_count += 1

        # --- EnergyData (1 per day with daily, weekly, monthly, yearly) ---
        for i in range(total_days):
            d = start + timedelta(days=i)
            date_str = d.strftime("%Y-%m-%d")
            sf = season_factor(d)
            day_type = 0.85 if d.weekday() >= 5 else 1.0
            daily_kwh = round(base_daily * sf * day_type * random.uniform(0.85, 1.15), 2)

            week_start = max(0, i - d.weekday())
            monthly_kwh = round(daily_kwh * 30 * random.uniform(0.9, 1.1), 2)
            yearly_kwh = round(daily_kwh * 365 * random.uniform(0.85, 1.15), 2)

            db.add(EnergyData(
                user_id=user.id, date=date_str,
                daily_consumption=daily_kwh,
                weekly_consumption=round(daily_kwh * 7, 2),
                monthly_consumption=monthly_kwh,
                yearly_consumption=yearly_kwh,
                voltage=round(random.uniform(215, 245), 1),
                current_load=round(random.uniform(2, 8), 1),
                battery_percentage=round(random.uniform(20, 100), 1),
                temperature=round(random.uniform(22, 38), 1),
                humidity=round(random.uniform(40, 80), 1),
            ))

        # --- InverterData ---
        battery_cap = random.uniform(100, 200) if u["backup"] != "No Backup" else 0
        inv = InverterData(
            user_id=user.id,
            battery_capacity=round(battery_cap, 1) if battery_cap > 0 else 0,
            current_percentage=round(random.uniform(40, 95), 1) if battery_cap > 0 else 0,
            charging_status=random.choice(["charging", "discharging", "idle"]) if battery_cap > 0 else "idle",
            charging_rate=round(random.uniform(0.5, 3.5), 2) if battery_cap > 0 else 0,
            current_load=round(random.uniform(800, 2500), 1),
            backup_time=round(random.uniform(2, 8), 1) if battery_cap > 0 else 2,
            solar_generation=round(random.uniform(1.5, 6.0), 2) if "Solar" in u["backup"] else round(random.uniform(0, 1.0), 2),
        )
        db.add(inv)

        # --- VoltageReadings (12 per day for last 14 days) ---
        for vr in generate_voltage_readings(u, end, 14):
            db.add(VoltageReading(user_id=user.id, **vr))

        # --- ChatHistory (5 conversations) ---
        for msg, resp in generate_chat_history(u):
            db.add(ChatHistory(user_id=user.id, message=msg, response=resp))

        # --- Simulations (6 scenarios) ---
        for sim in generate_simulations(u):
            db.add(Simulation(user_id=user.id, **sim))

        # --- Forecast History (daily forecasts for last 60 days) ---
        for i in range(60):
            d = end - timedelta(days=i)
            date_str = d.strftime("%Y-%m-%d")
            temp = round(random.uniform(22, 38), 1)
            hum = round(random.uniform(40, 80), 1)
            prev_demand = round(base_daily * season_factor(d) * random.uniform(0.85, 1.15), 2)
            predicted = round(prev_demand * random.uniform(0.9, 1.15), 2)
            confidence = round(random.uniform(0.75, 0.98), 2)
            peak_h = random.randint(10, 20)
            db.add(Forecast(
                user_id=user.id, temperature=temp, humidity=hum,
                date=date_str, time="12:00",
                weather=random.choice(["Sunny", "Cloudy", "Rainy", "Partly Cloudy"]),
                solar_generation=round(random.uniform(0, 6.0), 2),
                ev_charging=round(random.uniform(0, 3.5), 2),
                previous_demand=prev_demand, predicted_demand=predicted,
                confidence_score=confidence,
                peak_time=f"{peak_h:02d}:00",
            ))

        # --- Bills (monthly bills for last 6 months) ---
        seasons = ["Summer", "Summer", "Monsoon", "Monsoon", "Monsoon", "Summer"]
        for mi in range(6):
            m_date = datetime(2026, 1 + mi, 1) if mi < 6 else datetime(2026, 7, 1)
            month_name = m_date.strftime("%B")
            season = seasons[mi] if mi < len(seasons) else "Summer"
            monthly_cons = u["monthly_usage"] * random.uniform(0.85, 1.2)
            tariff = u["tariff"] * random.uniform(0.95, 1.05)
            tax = tariff * 0.05
            current = round(monthly_cons * tariff, 2)
            future = round(current * random.uniform(0.9, 1.15), 2)
            db.add(Bill(
                user_id=user.id, consumption=round(monthly_cons, 2),
                tariff=round(tariff, 2), tax_rate=round(tax, 2),
                current_bill=current, future_bill=future, season=season,
            ))

        # --- History (daily historical demand) ---
        for i in range(min(total_days, 180)):
            d = end - timedelta(days=i)
            date_str = d.strftime("%Y-%m-%d")
            sf = season_factor(d)
            daily = round(base_daily * sf * random.uniform(0.8, 1.2), 2)
            db.add(History(
                date=date_str, demand=round(daily * 1.2, 2),
                consumption=daily,
                temperature=round(random.uniform(22, 38), 1),
                humidity=round(random.uniform(40, 80), 1),
                weather=random.choice(["Sunny", "Cloudy", "Rainy", "Partly Cloudy"]),
            ))

        # --- Recommendations ---
        recommendations = [
            ("Switch to LED Lighting", f"Replace all incandescent bulbs with LED lights to save up to ₹{(u['monthly_usage'] * u['tariff'] * 0.08):.0f} per month.", "Lighting"),
            ("Use 5-Star Appliances", f"Upgrading to 5-star rated AC and refrigerator can save ₹{(u['monthly_usage'] * u['tariff'] * 0.12):.0f} monthly.", "Appliances"),
            ("Optimize AC Usage", f"Set AC to 24°C instead of 18°C to reduce cooling costs by up to 30%.", "HVAC"),
            ("Solar Rooftop Installation", f"A 3kW solar system in {u['city']} can generate ~400 units/month saving ₹{u['monthly_usage'] * u['tariff'] * 0.6:.0f}.", "Renewable"),
            ("Time-Based Load Shifting", f"Run washing machine and water heater during off-peak hours (9PM-6AM) for lower tariffs.", "Usage Pattern"),
            ("Smart Meter Benefits", f"Track real-time consumption with a smart meter to identify wastage patterns.", "Monitoring"),
        ]
        for title, desc, cat in recommendations:
            db.add(Recommendation(title=title, description=desc, savings=round(u['monthly_usage'] * u['tariff'] * 0.08, 2), category=cat))

        print(f"  -> {usage_count} ElectricityUsage records")
        print(f"  -> {total_days} EnergyData records")
        print(f"  -> 14 days VoltageReadings (168 records)")
        print(f"  -> Inverter, 5 chats, 6 simulations")
        print(f"  -> 60 Forecast history, 6 Bills, {total_days} History, 6 Recommendations")

    db.commit()
    db.close()
    print("\n--- Seeding Complete! ---")
    print(f"Total users: {len(DEMO_USERS)}")
    print("\nDemo user credentials (email / password):")
    for u in DEMO_USERS:
        print(f"  {u['email']:40s} / {u['password']}")

if __name__ == "__main__":
    main()
