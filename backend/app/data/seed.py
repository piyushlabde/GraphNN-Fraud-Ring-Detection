"""Synthetic transactions CSV generator.

Generates data/transactions.csv with ~10k+ rows, multiple fraud rings,
shared devices, shared IPs, circular transactions, and abnormal frequencies.

Run from the repo root:

    python -m backend.app.data.seed

"""
from __future__ import annotations

import csv
import os
import random
from datetime import datetime, timezone, timedelta


OUTPUT = os.environ.get("GRAPHNET_CSV", os.path.join(os.getcwd(), "data", "transactions.csv"))

MERCHANTS = [f"MCH-{i:05d}" for i in range(1, 120)]
DEVICES = [f"DEV-{i:05d}" for i in range(1, 200)]
IPS = [f"10.{i//256}.{i%256}.{j}" for i in range(0, 16) for j in range(1, 40)]


def main() -> None:
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    rng = random.Random(1729)

    columns = [
        "transaction_id",
        "sender_account",
        "receiver_account",
        "amount",
        "timestamp",
        "merchant_id",
        "device_id",
        "ip_address",
        "location",
        "is_fraud",
    ]

    accounts: list[str] = [f"ACC-{i:05d}" for i in range(1, 1100)]
    beneficiaries = [f"BEN-{i:05d}" for i in range(1, 220)]
    locations = ["NY", "CA", "TX", "FL", "IL", "GA", "WA", "MA", "AZ", "OR"]

    # Identify "ring" account windows — fraud rings reuse these slots.
    ring_windows = [
        accounts[200:220],
        accounts[400:420],
        accounts[700:720],
        accounts[860:880],
    ]
    # Each ring has its own shared device and IP cluster.
    shared_devices_per_ring = [DEVICES[i * 4:i * 4 + 3] for i in range(len(ring_windows))]
    shared_ips_per_ring = [IPS[i * 2:i * 2 + 2] for i in range(len(ring_windows))]

    rows: list[dict] = []
    t0 = datetime(2026, 6, 1, tzinfo=timezone.utc)

    # Legitimate background traffic (~7800)
    for i in range(7800):
        sender = rng.choice(accounts)
        receiver = rng.choice(accounts + beneficiaries)
        while receiver == sender:
            receiver = rng.choice(accounts + beneficiaries)
        amt = round(max(5, rng.gauss(180, 80)), 2)
        ts = t0 + timedelta(seconds=int(rng.random() * 28 * 86400))
        rows.append({
            **{c: "" for c in columns},
            "transaction_id": f"T-{i+1:06d}",
            "sender_account": sender,
            "receiver_account": receiver,
            "amount": amt,
            "timestamp": ts.isoformat(),
            "merchant_id": rng.choice(MERCHANTS),
            "device_id": rng.choice(DEVICES),
            "ip_address": rng.choice(IPS),
            "location": rng.choice(locations),
            "is_fraud": 0,
        })

    # Fraud ring traffic (~2400 total, distributed across rings)
    fraud_txn_no = 0
    for ring_idx, ring_accts in enumerate(ring_windows):
        shared_devs = shared_devices_per_ring[ring_idx]
        shared_ips = shared_ips_per_ring[ring_idx]
        # 600 transactions per ring
        for _ in range(600):
            sender = rng.choice(ring_accts)
            # 60% form a circular transfer, 40% go to merchants/beneficiaries.
            if rng.random() < 0.6:
                receiver = rng.choice([a for a in ring_accts if a != sender])
                merchant = ""
            else:
                receiver = rng.choice(beneficiaries)
                merchant = rng.choice(MERCHANTS)
            amt = round(abs(rng.gauss(1800, 800)), 2)  # abnormal
            ts = t0 + timedelta(seconds=int(rng.random() * 28 * 86400))
            # Cluster timestamps into bursts (50% within a 2-hour window):
            if rng.random() < 0.5:
                ts = ts.replace(hour=3, minute=int(rng.random() * 60))
            fraud_txn_no += 1
            rows.append({
                **{c: "" for c in columns},
                "transaction_id": f"T-F{fraud_txn_no:05d}",
                "sender_account": sender,
                "receiver_account": receiver,
                "amount": amt,
                "timestamp": ts.isoformat(),
                "merchant_id": merchant,
                "device_id": rng.choice(shared_devs),
                "ip_address": rng.choice(shared_ips),
                "location": rng.choice(["CA", "NY"]),  # ring-anchored
                "is_fraud": 1,
            })

    # Heavy merchant cluster: 4 ring accounts funnel through 1 merchant (burst).
    ring_accts = ring_windows[0][:4]
    target_merchant = MERCHANTS[42]
    for i in range(120):
        sender = rng.choice(ring_accts)
        ts = t0 + timedelta(seconds=int(rng.random() * 7 * 86400))
        rows.append({
            **{c: "" for c in columns},
            "transaction_id": f"T-X{i:05d}",
            "sender_account": sender,
            "receiver_account": "",
            "amount": round(max(900, abs(rng.gauss(1500, 400))), 2),
            "timestamp": ts.isoformat(),
            "merchant_id": target_merchant,
            "device_id": rng.choice(shared_devices_per_ring[0]),
            "ip_address": rng.choice(shared_ips_per_ring[0]),
            "location": "CA",
            "is_fraud": 1,
        })

    # Shuffle and write.
    rng.shuffle(rows)
    with open(OUTPUT, "w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)

    print(f"Wrote {len(rows):,} rows to {OUTPUT}")
    fraud = sum(1 for r in rows if str(r["is_fraud"]) == "1")
    print(f"  - {fraud:,} fraud rows ({fraud/len(rows)*100:.1f}%)")


if __name__ == "__main__":
    main()
