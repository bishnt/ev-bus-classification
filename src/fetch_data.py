"""Download the PulseBat processed features (MIT licence) into data/external/."""
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

COMMIT = "92aeb9b8a26bc337164401411271fa8eeadf605c"  # pinned so results repeat
BASE = ("https://raw.githubusercontent.com/terencetaothucb/"
        f"Pulse-Voltage-Response-Generation/{COMMIT}/ProcessedData_adjustable/")
DEST = Path(__file__).resolve().parents[1] / "data" / "external" / "pulsebat"
FILES = {
    "LFP_35Ah": "35Ah LFP/LFP_35Ah_W_5000.xlsx",
    "NMC_21Ah": "21Ah NMC/NMC_21Ah_W_5000.xlsx",
    "NMC_2.1Ah": "2.1Ah NMC/NMC_2.1Ah_W_5000.xlsx",
    "LMO_10Ah": "10Ah LMO/LMO_10Ah_W_5000.xlsx",
}


def main():
    DEST.mkdir(parents=True, exist_ok=True)
    for name, remote in FILES.items():
        target = DEST / f"{name}.xlsx"
        if not target.exists():
            with urlopen(BASE + quote(remote), timeout=60) as response:
                target.write_bytes(response.read())
        print(target.name, target.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
