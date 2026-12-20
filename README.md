# Hofman Avarma für Home Assistant

Die Integration liest die Hofman Avarma lokal per Modbus TCP aus und legt ein Dashboard in der Seitenleiste an. Sie zeigt die Livewerte, den momentanen COP und die geschätzte JAZ im laufenden Kalenderjahr. Ein verifizierter Modbus-Schreibzugriff ermöglicht Ein/Aus, Auto-Frequenz und die Änderung des Heizsollwerts.

## Installation

1. Im Marketplace das Repository `https://github.com/S4tefan/Waermepumpe` als Integration hinzufügen und installieren.
2. Home Assistant neu starten.
3. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Hofman Avarma** öffnen.
4. IP-Adresse, Port und Modbus-Geräteadresse kontrollieren und den Leistungssensor in W oder kW eintragen.
5. Die Seite **Hofman Avarma** erscheint in der Seitenleiste.

Die vorbefüllten Verbindungsdaten sind `192.168.1.123:502`, Geräteadresse `1`. Der vorbefüllte Leistungssensor ist `sensor.stromzahler_warmepumpe_power`. Die Integration kann ohne gültigen Stromzählersensor eingerichtet werden. COP und JAZ benötigen dessen Messwerte.

## Wechsel von Version 1.x

Wenn du ein Avarma-YAML-Paket aus Version 1.x aktiviert hast, entferne dieses Paket vor dem Neustart aus der eingebundenen Paketablage. Entferne einen separat eingetragenen `hofman_avarma:`-Block ebenfalls. Die neue Integration fragt die Wärmepumpe selbst ab. Eine bereits getrennt konfigurierte Avarma-Modbus-Abfrage kann parallel dieselben Werte abrufen. Falls du alte Modbus-Entitäten in Automationen nutzt, migriere diese vor dem Entfernen des alten Hubs.

Optional kannst du den Eintrag der Integration neu einrichten, wenn sich die Verbindungsdaten ändern. Das Löschen des Eintrags und eine neue Einrichtung beginnen eine neue Energiebilanz.

## Effizienz

Die geschätzte Wärmeleistung basiert auf dem gemeldeten Durchfluss in l/min und Vorlauf minus Rücklauf. Die JAZ verwendet die erfasste Netto-Wärme und den Stromverbrauch im laufenden Kalenderjahr ab Einrichtung. Negative Wärmeleistung beim Abtauen mindert die Wärmebilanz. Im Kühlbetrieb würde negativer Wärmestrom ebenfalls in die Bilanz einfließen. Messlücken werden ausgespart. Die neue Version übernimmt keine alten YAML-Energiezähler.
