"""Avarma verified controls."""
from homeassistant.components.switch import SwitchEntity

from .const import SWITCHES
from .entity import AvarmaEntity


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([
        AvarmaSwitch(entry, key, name, address) for key, (name, address) in SWITCHES.items()
    ])


class AvarmaSwitch(AvarmaEntity, SwitchEntity):
    def __init__(self, entry, key, name, address):
        super().__init__(entry, key, name)
        self.address = address

    @property
    def available(self):
        return super().available and self.coordinator.data.get(self.key) in (0, 1)

    @property
    def is_on(self):
        return self.coordinator.data.get(self.key) == 1

    async def async_turn_on(self, **kwargs):
        await self.coordinator.write(self.address, 1)

    async def async_turn_off(self, **kwargs):
        await self.coordinator.write(self.address, 0)
