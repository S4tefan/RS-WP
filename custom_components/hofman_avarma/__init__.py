"""Install Hofman Avarma entities and the sidebar view."""
from pathlib import Path

from homeassistant.components import frontend
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.panel_custom import async_register_panel
from homeassistant.helpers import config_validation as cv, entity_registry as er

from .const import DOMAIN, EFFICIENCY, SENSORS, SWITCHES
from .coordinator import AvarmaCoordinator

PANEL = "hofman-avarma"
MODULE_URL = "/hofman_avarma_static/panel.js"
PLATFORMS = ("sensor", "switch", "number")
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass, config):
    await hass.http.async_register_static_paths([
        StaticPathConfig(MODULE_URL, str(Path(__file__).with_name("panel.js")), False)
    ])
    return True


async def async_setup_entry(hass, entry):
    coordinator = AvarmaCoordinator(hass, entry)
    try:
        await coordinator.async_config_entry_first_refresh()
    except Exception:
        coordinator.client.close()
        raise
    entry.runtime_data = coordinator
    registry = er.async_get(hass)
    entities = {"meterPower": entry.data["meter"]}
    for platform, keys in (
        ("sensor", (*SENSORS, *EFFICIENCY)),
        ("switch", SWITCHES),
        ("number", ("heatControl",)),
    ):
        for key in keys:
            registered = registry.async_get_or_create(
                platform, DOMAIN, f"{entry.entry_id}_{key}", config_entry=entry,
                suggested_object_id=f"avarma_{key.lower()}",
            )
            entities[key] = registered.entity_id
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await async_register_panel(
        hass,
        frontend_url_path=PANEL,
        webcomponent_name="hofman-avarma-panel",
        sidebar_title="Hofman Avarma",
        sidebar_icon="mdi:heat-pump",
        module_url=f"{MODULE_URL}?v=2.0.1",
        config={"entities": entities},
    )
    return True


async def async_unload_entry(hass, entry):
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    frontend.async_remove_panel(hass, PANEL)
    coordinator = entry.runtime_data
    await coordinator.store.async_save(dict(coordinator.balance))
    coordinator.client.close()
    return True
