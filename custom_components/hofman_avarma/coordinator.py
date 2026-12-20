"""Coordinate Modbus traffic and keep the calendar-year energy balance."""
import asyncio
from datetime import datetime, timedelta
import logging
from math import isfinite

from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util
from pymodbus.exceptions import ModbusException

from .client import AvarmaClient
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)
INTERVAL = timedelta(seconds=20)


def heat_and_power(data, state):
    heat = None
    if all(key in data for key in ("flow", "supply", "return")) and data["flow"] >= 0:
        heat = data["flow"] * (data["supply"] - data["return"]) * 4.186 / 60
    electric = None
    if state is not None:
        try:
            power = float(state.state)
        except (ValueError, TypeError):
            power = -1
        unit = state.attributes.get("unit_of_measurement")
        if isfinite(power) and power >= 0 and unit in ("W", "kW"):
            electric = power / 1000 if unit == "W" else power
    return heat, electric


class AvarmaCoordinator(DataUpdateCoordinator):
    def __init__(self, hass, entry):
        super().__init__(hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=INTERVAL)
        self.client = AvarmaClient(entry.data)
        self.meter = entry.data["meter"]
        self.lock = asyncio.Lock()
        # Start a new balance after correcting the supply and return registers.
        self.store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.energy_corrected")
        self.balance = {}
        self.previous = None
        self.last_saved = None

    async def _async_setup(self):
        self.balance = await self.store.async_load() or {}

    def add_sample(self, now, heat, electric):
        year = now.year
        if self.balance.get("year") != year:
            self.balance = {"year": year, "heat": 0.0, "electric": 0.0}
        if heat is not None and electric is not None and self.previous is not None:
            previous_at, previous_heat, previous_electric = self.previous
            seconds = now.timestamp() - previous_at.timestamp()
            if 0 < seconds <= 2 * INTERVAL.total_seconds():
                if previous_at.year != year:
                    first_day = datetime(year, 1, 1, tzinfo=now.tzinfo)
                    seconds = max(0, now.timestamp() - first_day.timestamp())
                self.balance["heat"] += previous_heat * seconds / 3600
                self.balance["electric"] += previous_electric * seconds / 3600
        self.previous = (now, heat, electric) if heat is not None and electric is not None else None

    async def _async_update_data(self):
        try:
            async with self.lock:
                async with asyncio.timeout(12):
                    data = await self.client.snapshot()
        except (OSError, ModbusException, TimeoutError) as err:
            self.previous = None
            self.client.close()
            raise UpdateFailed(str(err)) from err
        now = dt_util.now()
        heat, electric = heat_and_power(data, self.hass.states.get(self.meter))
        self.add_sample(now, heat, electric)
        if self.last_saved is None or now.timestamp() - self.last_saved >= 60:
            await self.store.async_save(dict(self.balance))
            self.last_saved = now.timestamp()
        return {
            **data,
            "thermalPower": heat,
            "cop": heat / electric if heat is not None and heat > 0 and electric else None,
            "heatYear": self.balance["heat"],
            "electricYear": self.balance["electric"],
            "jaz": self.balance["heat"] / self.balance["electric"] if self.balance["electric"] > 0 else None,
        }

    async def write(self, address, value):
        try:
            async with self.lock:
                if not self.last_update_success:
                    raise HomeAssistantError("Die Wärmepumpe ist momentan nicht erreichbar.")
                await self.client.write_verified(address, value)
        except (OSError, ModbusException) as err:
            raise HomeAssistantError(str(err)) from err
        await self.async_request_refresh()
