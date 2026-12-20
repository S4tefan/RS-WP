"""Settings and Avarma holding-register mapping."""

DOMAIN = "hofman_avarma"
DEFAULT_METER = "sensor.stromzahler_warmepumpe_power"
SENSORS = {
    'outside': ('Außentemperatur', 4360, 0.1, '°C'),
    'minPump': ('Min Pumpengeschwindigkeit', 8249, 10, '%'),
    'maxHz': ('Max Frequenz', 8235, 1, 'Hz'),
    'minHz': ('Min Frequenz', 8236, 1, 'Hz'),
    'mode': ('Modus', 4097, 1, None),
    'hysteresis': ('Soll Hysterese', 8196, 0.1, '°C'),
    'pumpStatus': ('Status Pumpen und Co.', 4355, 1, None),
    'setHeat': ('Heizen Sollwert', 4098, 1, '°C'),
    'supply': ('Vorlauftemperatur', 4365, 0.1, '°C'),
    'return': ('Rücklauftemperatur', 4366, 0.1, '°C'),
    'flow': ('Wasserdurchfluss', 4368, 0.1, 'l/min'),
    'dhw': ('WP Brauchwassertemperatur', 4367, 0.1, '°C'),
    'fan': ('WP Lüfterdrehzahl', 4374, 1, 'rpm'),
    'status': ('Wärmepumpe Status', 4354, 1, None),
    'hz': ('Kompressor Frequenz', 4373, 1, 'Hz'),
    'targetHz': ('Kompressor Sollwert Frequenz', 4378, 1, 'Hz'),
    'amps': ('Kompressor Strom', 4379, 0.1, 'A'),
    'pump': ('Wasserpumpe Geschwindigkeit', 4611, 1, '%'),
    'activeMode': ('Wärmepumpe Modus', 4612, 1, None),
    'setHz': ('Soll Frequenz', 8287, 1, 'Hz'),
}
SWITCHES = {
    'auto': ('WP Auto Frequenz', 8230),
    'power': ('Wärmepumpe Ein/Aus', 4096),
}
EFFICIENCY = {
    "thermalPower": ("Wärmeleistung geschätzt", "kW"),
    "cop": ("COP", None),
    "jaz": ("JAZ laufendes Kalenderjahr", None),
    "heatYear": ("Wärme laufendes Kalenderjahr", "kWh"),
    "electricYear": ("Strom laufendes Kalenderjahr", "kWh"),
}
