"""Common Avarma entities."""
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN


class AvarmaEntity(CoordinatorEntity):
    _attr_has_entity_name = True

    def __init__(self, entry, key, name):
        super().__init__(entry.runtime_data)
        self.key = key
        self._attr_name = name
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            manufacturer="Hofman",
            model="Avarma",
            name="Hofman Avarma",
        )

    @property
    def available(self):
        return super().available and self.coordinator.data.get(self.key) is not None
