"""Install Hofman Avarma entities and the sidebar view."""
from pathlib import Path

from homeassistant.components import frontend, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.panel_custom import async_register_panel
from homeassistant.helpers import config_validation as cv, entity_registry as er

from .const import DOMAIN, EFFICIENCY, SENSORS, SWITCHES
from .coordinator import AvarmaCoordinator

PANEL = "hofman-avarma"
MODULE_URL = "/hofman_avarma_static/panel.js"
PLATFORMS = ("sensor", "switch", "number")
ENTITY_KEYS = {
    "sensor": (*SENSORS, *EFFICIENCY),
    "switch": tuple(SWITCHES),
    "number": ("heatControl",),
}
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


@websocket_api.websocket_command({"type": "hofman_avarma/entities"})
@websocket_api.async_response
async def async_get_panel_entities(hass, connection, msg):
    """Return live registry bindings for the configured heat pump."""
    registry = er.async_get(hass)
    for entry in hass.config_entries.async_entries(DOMAIN):
        if not getattr(entry, "runtime_data", None):
            continue
        entities = {"meterPower": entry.data["meter"]}
        for platform, keys in ENTITY_KEYS.items():
            for key in keys:
                entity_id = registry.async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}")
                if entity_id is not None:
                    entities[key] = entity_id
        connection.send_result(msg["id"], entities)
        return
    connection.send_error(msg["id"], "not_found", "Hofman Avarma is not configured")


async def async_setup(hass, config):
    websocket_api.async_register_command(hass, async_get_panel_entities)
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
    for platform, keys in ENTITY_KEYS.items():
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
        module_url=f"{MODULE_URL}?v=2.0.3",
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
