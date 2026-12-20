"""Avarma heating setpoint."""
from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.exceptions import HomeAssistantError

from .const import SENSORS
from .entity import AvarmaEntity


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([AvarmaSetpoint(entry)])


class AvarmaSetpoint(AvarmaEntity, NumberEntity):
    _attr_native_min_value = 0
    _attr_native_max_value = 50
    _attr_native_step = 1
    _attr_native_unit_of_measurement = "°C"
    _attr_mode = NumberMode.BOX

    def __init__(self, entry):
        super().__init__(entry, "heatControl", "Heizsollwert")

    @property
    def available(self):
        return self.coordinator.last_update_success and self.native_value is not None

    @property
    def native_value(self):
        return self.coordinator.data.get("setHeat")

    async def async_set_native_value(self, value):
        if not 0 <= value <= 50 or not float(value).is_integer():
            raise HomeAssistantError("Der Heizsollwert muss ganzzahlig zwischen 0 und 50 °C liegen.")
        await self.coordinator.write(SENSORS["setHeat"][1], int(value))
