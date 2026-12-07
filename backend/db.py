from pathlib import Path
import os
import socket
import struct
from dotenv import load_dotenv
from sqlalchemy import (
    Boolean,
    Column,
    Float,
    ForeignKey,
    Integer,
    JSON,
    MetaData,
    String,
    Table,
    UniqueConstraint,
    create_engine,
    false,
    true,
)
from sqlalchemy.engine import make_url

BASE = Path(__file__).resolve().parent
load_dotenv(BASE / ".env")
metadata = MetaData()

drones = Table(
    "drones",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=False),
    Column("name", String, nullable=False),
    Column("mode", String, nullable=False),
    Column("seq", Integer, nullable=False),
    Column("streak", Integer, nullable=False),
    Column("trusted", JSON, nullable=False),
    Column("code", String, nullable=False, server_default="DRN-000"),
    Column("model_type", String, nullable=False, server_default="Autonomous UAV"),
    Column("battery", Float, nullable=False, server_default="94.0"),
    Column("altitude", Float, nullable=False, server_default="120.0"),
    Column("gps_status", String, nullable=False, server_default="Connected"),
    Column("comm_status", String, nullable=False, server_default="Encrypted"),
    Column("sensor_status", String, nullable=False, server_default="Nominal"),
    Column("is_active", Boolean, nullable=False, server_default=true()),
    Column("base_lat", Float, nullable=False, server_default="13.046"),
    Column("base_lon", Float, nullable=False, server_default="80.205"),
    Column("route_config", JSON, nullable=True),
    Column("created_at", String, nullable=False, server_default=""),
)

samples = Table(
    "telemetry",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("drone", ForeignKey("drones.id"), nullable=False),
    Column("seq", Integer, nullable=False),
    Column("time", String, nullable=False),
    Column("reading", JSON, nullable=False),
    Column("expected", JSON, nullable=False),
    Column("score", Float, nullable=False),
    Column("altitude", Float, nullable=False, server_default="120.0"),
    Column("battery", Float, nullable=False, server_default="94.0"),
    Column("classification", String, nullable=False, server_default="Normal"),
    Column("confidence", Float, nullable=False, server_default="0.0"),
    Column("severity", String, nullable=False, server_default="Low"),
    Column("reason", String, nullable=False, server_default="Nominal telemetry within expected flight corridor."),
    Column("deviation_m", Float, nullable=False, server_default="0.0"),
    Column("simulated", Boolean, nullable=False, server_default=false()),
    UniqueConstraint("drone", "seq"),
)

events = Table(
    "events",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("drone", ForeignKey("drones.id"), nullable=False),
    Column("time", String, nullable=False),
    Column("kind", String, nullable=False),
    Column("severity", String, nullable=False),
    Column("detail", String, nullable=False),
    Column("status", String, nullable=False),
    Column("score", Float),
    Column("incident", ForeignKey("events.id")),
    Column("category", String, nullable=False, server_default="Telemetry"),
    Column("simulated", Boolean, nullable=False, server_default=false()),
)

alerts = Table(
    "alerts",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("alert_code", String, nullable=False),
    Column("drone_id", ForeignKey("drones.id"), nullable=True),
    Column("attack_type", String, nullable=False),
    Column("severity", String, nullable=False),
    Column("confidence", Float, nullable=True),
    Column("created_at", String, nullable=False),
    Column("description", String, nullable=False),
    Column("status", String, nullable=False, server_default="Active"),
    Column("simulated", Boolean, nullable=False, server_default=false()),
    Column("source_event_id", ForeignKey("events.id"), nullable=True),
    Column("details", JSON, nullable=True),
)

deviations = Table(
    "deviations",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("drone_id", ForeignKey("drones.id"), nullable=False),
    Column("seq", Integer, nullable=False),
    Column("time", String, nullable=False),
    Column("expected_lat", Float, nullable=False),
    Column("expected_lon", Float, nullable=False),
    Column("detected_lat", Float, nullable=False),
    Column("detected_lon", Float, nullable=False),
    Column("distance_m", Float, nullable=False),
    Column("threshold_m", Float, nullable=False),
    Column("jump_m", Float, nullable=False, server_default="0.0"),
    Column("severity", String, nullable=False),
    Column("simulated", Boolean, nullable=False, server_default=false()),
    Column("reason", String, nullable=False),
)

network_packets = Table(
    "network_packets",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("drone_id", ForeignKey("drones.id"), nullable=True),
    Column("time", String, nullable=False),
    Column("direction", String, nullable=False),
    Column("src_addr", String, nullable=False),
    Column("dst_addr", String, nullable=False),
    Column("device_uid", String, nullable=False),
    Column("packet_size", Integer, nullable=False),
    Column("protocol", String, nullable=False, server_default="AES-256-GCM/UDP"),
    Column("encrypted", Boolean, nullable=False, server_default=true()),
    Column("auth_status", String, nullable=False),
    Column("threat_type", String, nullable=True),
    Column("simulated", Boolean, nullable=False, server_default=false()),
    Column("detail", String, nullable=False),
)

trusted_devices = Table(
    "trusted_devices",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("device_uid", String, nullable=False, unique=True),
    Column("name", String, nullable=False),
    Column("ip_address", String, nullable=False),
    Column("mac_address", String, nullable=False),
    Column("drone_id", ForeignKey("drones.id"), nullable=True),
    Column("status", String, nullable=False, server_default="Trusted"),
    Column("last_seen", String, nullable=False),
)

recoveries = Table(
    "recoveries",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("drone_id", ForeignKey("drones.id"), nullable=False),
    Column("alert_id", ForeignKey("alerts.id"), nullable=True),
    Column("recommended_action", String, nullable=False),
    Column("recommendation_reason", String, nullable=False),
    Column("selected_action", String, nullable=True),
    Column("status", String, nullable=False),
    Column("initiated_by", String, nullable=False),
    Column("simulated", Boolean, nullable=False, server_default=true()),
    Column("created_at", String, nullable=False),
    Column("completed_at", String, nullable=True),
    Column("detail", String, nullable=False),
)

system_settings = Table(
    "system_settings",
    metadata,
    Column("key", String, primary_key=True),
    Column("value", JSON, nullable=False),
    Column("updated_at", String, nullable=False),
)

audit_logs = Table(
    "audit_logs",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("time", String, nullable=False),
    Column("actor", String, nullable=False),
    Column("action", String, nullable=False),
    Column("target", String, nullable=False),
    Column("detail", String, nullable=False),
)


def _skip_dns_name(packet: bytes, offset: int) -> int:
    """Advance past an RFC-1035 domain name (labels or compression pointer)."""
    while offset < len(packet):
        length = packet[offset]
        if length == 0:
            return offset + 1
        if (length & 0xC0) == 0xC0:
            return offset + 2
        offset += 1 + length
    return len(packet)


def _resolve_ipv4_fallback(host: str) -> str | None:
    """Resolve an IPv4 A record via public DNS when local system DNS refuses lookup."""
    labels = [p.encode("ascii") for p in host.rstrip(".").split(".") if p]
    if not labels:
        return None
    txid = int.from_bytes(os.urandom(2), "big")
    qname = b"".join(bytes([len(p)]) + p for p in labels) + b"\x00"
    query = struct.pack("!HHHHHH", txid, 0x0100, 1, 0, 0, 0) + qname + struct.pack("!HH", 1, 1)

    for resolver in ("1.1.1.1", "8.8.8.8"):
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
                sock.settimeout(2.5)
                sock.sendto(query, (resolver, 53))
                data, _ = sock.recvfrom(2048)
        except OSError:
            continue
        if len(data) < 12:
            continue
        rid, flags, qdcount, ancount, _, _ = struct.unpack("!HHHHHH", data[:12])
        if rid != txid or (flags & 0x000F) != 0:
            continue
        offset = 12
        for _ in range(qdcount):
            offset = _skip_dns_name(data, offset) + 4
        for _ in range(ancount):
            offset = _skip_dns_name(data, offset)
            if offset + 10 > len(data):
                break
            rtype, rclass, _, rdlength = struct.unpack("!HHIH", data[offset : offset + 10])
            offset += 10
            if offset + rdlength > len(data):
                break
            if rtype == 1 and rclass == 1 and rdlength == 4:
                return socket.inet_ntoa(data[offset : offset + 4])
            offset += rdlength
    return None


def database(migrations=False):
    url = (os.getenv("MIGRATION_DATABASE_URL") if migrations else None) or os.getenv("DATABASE_URL")
    if not url:
        raise RuntimeError("Set DATABASE_URL in backend/.env (see .env.example).")
    if url.startswith(("postgres://", "postgresql://")):
        url = "postgresql+psycopg://" + url.split("://", 1)[1]
    options: dict = {"connect_timeout": 8} if url.startswith("postgresql") else {}
    if options:
        parsed = make_url(url)
        if parsed.host and "hostaddr" not in parsed.query:
            try:
                socket.getaddrinfo(parsed.host, parsed.port or 5432)
            except socket.gaierror:
                # Local resolver may refuse *.aws.neon.tech; supply hostaddr while keeping host for TLS SNI.
                ip = _resolve_ipv4_fallback(parsed.host)
                if ip:
                    options["hostaddr"] = ip
    return create_engine(url, pool_pre_ping=True, hide_parameters=True, connect_args=options)
