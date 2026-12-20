"""Measured and calculated Avarma signals."""
from homeassistant.components.sensor import SensorEntity, SensorDeviceClass, SensorStateClass

from .const import EFFICIENCY, SENSORS
from .entity import AvarmaEntity


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([
        *(AvarmaSensor(entry, key, name, unit) for key, (name, _, _, unit) in SENSORS.items()),
        *(AvarmaSensor(entry, key, name, unit) for key, (name, unit) in EFFICIENCY.items()),
    ])


class AvarmaSensor(AvarmaEntity, SensorEntity):
    def __init__(self, entry, key, name, unit):
        super().__init__(entry, key, name)
        self._attr_native_unit_of_measurement = unit
        if key in ("heatYear", "electricYear"):
            self._attr_device_class = SensorDeviceClass.ENERGY
        elif unit == "kW":
            self._attr_device_class = SensorDeviceClass.POWER
        if key not in ("heatYear", "electricYear", "mode", "activeMode", "status", "pumpStatus"):
            self._attr_state_class = SensorStateClass.MEASUREMENT

    @property
    def native_value(self):
        value = self.coordinator.data.get(self.key)
        return round(value, 4) if value is not None else None
