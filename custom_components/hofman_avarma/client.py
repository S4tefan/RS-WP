"""Avarma Modbus TCP connection."""
import inspect

from pymodbus.client import AsyncModbusTcpClient

from .const import SENSORS, SWITCHES


class AvarmaClient:
    def __init__(self, settings):
        self.connection = AsyncModbusTcpClient(
            settings["host"], port=settings["port"], timeout=2, retries=0
        )
        self.slave = settings["slave"]
        parameters = inspect.signature(self.connection.read_holding_registers).parameters
        keyword = "device_id" if "device_id" in parameters else "slave"
        self.device = {keyword: self.slave}

    async def connect(self):
        if not self.connection.connected and not await self.connection.connect():
            raise OSError("Modbus TCP connection failed")

    async def read(self, address, count=1):
        await self.connect()
        response = await self.connection.read_holding_registers(
            address, count=count, **self.device
        )
        if response.isError() or len(response.registers) != count:
            raise OSError(f"Cannot read holding register {address}: {response}")
        return response.registers

    async def write_verified(self, address, value):
        await self.connect()
        response = await self.connection.write_register(address, value, **self.device)
        if response.isError():
            raise OSError(f"Cannot write register {address}: {response}")
        if (await self.read(address))[0] != value:
            raise OSError(f"Register {address} did not confirm the value")

    async def snapshot(self):
        definitions = {address: (key, scale) for key, (_, address, scale, _) in SENSORS.items()}
        definitions.update({address: (key, 1) for key, (_, address) in SWITCHES.items()})
        data = {}
        # Read only supplied registers, including runs of consecutive addresses.
        addresses = sorted(definitions)
        while addresses:
            start = end = addresses.pop(0)
            while addresses and addresses[0] == end + 1:
                end = addresses.pop(0)
            try:
                registers = await self.read(start, end - start + 1)
            except OSError:
                if end == start:
                    continue
                registers = []
                for address in range(start, end + 1):
                    try:
                        registers.append((await self.read(address))[0])
                    except OSError:
                        registers.append(None)
            for address, raw in zip(range(start, end + 1), registers):
                if raw is not None:
                    key, scale = definitions[address]
                    signed = raw if raw < 32768 else raw - 65536
                    data[key] = round(signed * scale, 4)
        if not data:
            raise OSError("No Avarma registers could be read")
        return data

    def close(self):
        self.connection.close()
