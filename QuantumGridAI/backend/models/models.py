from sqlalchemy import Column, Integer, Float, String, DateTime, Text, Boolean, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    country = Column(String, default="")
    house_type = Column(String, default="")
    family_members = Column(Integer, default=1)
    monthly_usage = Column(Float, default=0.0)
    electricity_tariff = Column(Float, default=0.0)
    power_backup = Column(String, default="No Backup")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    inverter = relationship("InverterData", back_populates="user", uselist=False)
    usage_records = relationship("ElectricityUsage", back_populates="user")
    voltage_readings = relationship("VoltageReading", back_populates="user")
    chat_history = relationship("ChatHistory", back_populates="user")


class InverterData(Base):
    __tablename__ = "inverter_data"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    battery_capacity = Column(Float, default=0.0)
    current_percentage = Column(Float, default=0.0)
    charging_status = Column(String, default="Idle")
    charging_rate = Column(Float, default=0.0)
    current_load = Column(Float, default=0.0)
    backup_time = Column(Float, default=0.0)
    solar_generation = Column(Float, default=0.0)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="inverter")


class ElectricityUsage(Base):
    __tablename__ = "electricity_usage"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(String, nullable=False)
    time = Column(String, nullable=False)
    consumption = Column(Float, nullable=False)
    temperature = Column(Float, default=0.0)
    humidity = Column(Float, default=0.0)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="usage_records")


class VoltageReading(Base):
    __tablename__ = "voltage_readings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    voltage = Column(Float, nullable=False)
    grid_frequency = Column(Float, default=0.0)
    current_load = Column(Float, default=0.0)
    time_of_day = Column(String, nullable=False)
    transformer_region = Column(String, default="")
    is_abnormal = Column(Boolean, default=False)
    risk_level = Column(String, default="Low")
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="voltage_readings")


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    message = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    context = Column(JSON, default={})
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="chat_history")


class Forecast(Base):
    __tablename__ = "forecasts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    temperature = Column(Float, nullable=False)
    humidity = Column(Float, nullable=False)
    date = Column(String, nullable=False)
    time = Column(String, nullable=False)
    weather = Column(String, nullable=False)
    solar_generation = Column(Float, default=0.0)
    ev_charging = Column(Float, default=0.0)
    previous_demand = Column(Float, nullable=False)
    predicted_demand = Column(Float, nullable=False)
    confidence_score = Column(Float, default=0.0)
    peak_time = Column(String, default="")
    created_at = Column(DateTime, server_default=func.now())


class History(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, nullable=False)
    demand = Column(Float, nullable=False)
    consumption = Column(Float, nullable=False)
    temperature = Column(Float, nullable=False)
    humidity = Column(Float, nullable=False)
    weather = Column(String, default="Sunny")
    created_at = Column(DateTime, server_default=func.now())


class Bill(Base):
    __tablename__ = "bills"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    consumption = Column(Float, nullable=False)
    tariff = Column(Float, nullable=False)
    tax_rate = Column(Float, nullable=False)
    current_bill = Column(Float, nullable=False)
    future_bill = Column(Float, nullable=False)
    season = Column(String, default="Summer")
    created_at = Column(DateTime, server_default=func.now())


class Simulation(Base):
    __tablename__ = "simulations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    scenario = Column(String, nullable=False)
    predicted_demand = Column(Float, nullable=False)
    estimated_bill = Column(Float, nullable=False)
    peak_demand = Column(Float, nullable=False)
    savings = Column(Float, default=0.0)
    created_at = Column(DateTime, server_default=func.now())


class EnergyData(Base):
    __tablename__ = "energy_data"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(String, nullable=False)
    daily_consumption = Column(Float, default=0.0)
    weekly_consumption = Column(Float, default=0.0)
    monthly_consumption = Column(Float, default=0.0)
    yearly_consumption = Column(Float, default=0.0)
    voltage = Column(Float, default=0.0)
    current_load = Column(Float, default=0.0)
    battery_percentage = Column(Float, default=0.0)
    temperature = Column(Float, default=0.0)
    humidity = Column(Float, default=0.0)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", backref="energy_data")


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    savings = Column(Float, default=0.0)
    category = Column(String, default="general")
    created_at = Column(DateTime, server_default=func.now())
