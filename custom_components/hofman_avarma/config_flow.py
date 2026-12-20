"""Set up the heat pump from Home Assistant's integration list."""
import asyncio

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.helpers import selector
from pymodbus.exceptions import ModbusException

from .client import AvarmaClient
from .const import DEFAULT_METER, DOMAIN


class AvarmaConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        errors = {}
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            user_input["host"] = user_input["host"].strip()
            user_input["port"] = int(user_input["port"])
            user_input["slave"] = int(user_input["slave"])
            client = AvarmaClient(user_input)
            try:
                async with asyncio.timeout(8):
                    await client.read(4365, 2)
            except (OSError, ModbusException, TimeoutError, ValueError):
                errors["base"] = "cannot_connect"
            else:
                return self.async_create_entry(title="Hofman Avarma", data=user_input)
            finally:
                client.close()

        values = {
            "host": "192.168.1.123", "port": 502, "slave": 1, "meter": DEFAULT_METER,
            **(user_input or {}),
        }
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({
                vol.Required("host", default=values["host"]): selector.TextSelector(),
                vol.Required("port", default=values["port"]): selector.NumberSelector(selector.NumberSelectorConfig(min=1, max=65535, step=1, mode=selector.NumberSelectorMode.BOX)),
                vol.Required("slave", default=values["slave"]): selector.NumberSelector(selector.NumberSelectorConfig(min=1, max=247, step=1, mode=selector.NumberSelectorMode.BOX)),
                vol.Required("meter", default=values["meter"]): selector.EntitySelector(selector.EntitySelectorConfig(domain="sensor")),
            }),
            errors=errors,
        )
