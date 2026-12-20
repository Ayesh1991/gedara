#!/usr/bin/env python3
"""gedara-home: the bridge between Home Assistant and Gedara (Phase 8, docs/home-assistant).

It runs on the Gedara Raspberry Pi (next to the printer and the music speaker) and talks to:
  * Home Assistant, on the home network, through HA's websocket API with a long-lived token made for
    a non-admin HA user "Gedara". The token stays in /etc/gedara-home/ha-token and goes nowhere else;
  * Gedara, only through the home-agent Edge Function (protocol v1,
    supabase/functions/_shared/home/protocol.ts): pairing by an 8-digit code (the Pi makes its own
    key and sends only its sha256), a long-poll (<= 25 s) that returns as soon as Gedara sends a
    command, and short syncs that report what changed.

What it reports: doors and windows (binary_sensors with a door/window/opening/garage_door class),
lights, switches and climate (the AC), with their HA area (room). Changes go to Gedara within ~1 s;
an AC's room temperature at most every 5 minutes (Supabase's log budget).

What it will do: only switch/light turn_on/turn_off and climate turn_on/turn_off/set_temperature/
set_hvac_mode, on an entity it reported, with the temperature inside that AC's own range and a
mode it has; and (Phase 8c) for a Google TV from HA's Android TV Remote integration: on/off,
play/pause, volume up/down/mute, the arrow keys + OK/Back/Home, Settings, Exit, Channel up/down (TV_KEYS) and opening the apps in
TV_APPS, through the TV's own remote.* entity (found by its HA device; Gedara never names it).
Everything else is refused here, whatever Gedara asks: no locks, alarms, covers, scripts,
automations, scenes, other keys or apps, or homeassistant.* services, ever.

    gedara-home pair       make the key (once) and show the pairing code until Gedara has it
    gedara-home setup-ha   ask for Home Assistant's address and token (hidden), then check them
    gedara-home check-ha   connect to Home Assistant with the token and say what it found (no secrets)
    gedara-home status     what the bridge knows (no secrets)
    gedara-home run        the service (systemd: gedara-home.service)

Stdlib + python3-websocket (websocket-client).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import random
import re
import secrets
import shutil
import ssl
import sys
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

VERSION = "0.3.3"
# Long-poll: Gedara holds a quiet sync this many seconds (one logged request a minute, not ~7 every
# 25 s; Supabase's free Log Ingestion is the tight quota). Needs media-agent-4 / home-agent-3.
WAIT_S = 55
AGENT = f"gedara-home {VERSION}"
ROOT = Path(os.environ.get("GEDARA_HOME_ROOT", "/"))
CONF = ROOT / "etc/gedara-home"
KEY_FILE = CONF / "key"
SERVER_FILE = CONF / "server"  # "gedara" or "gedara-staging" (written by setup-home.sh)
HA_URL_FILE = CONF / "ha-url"  # e.g. http://homeassistant.local:8123 (written by install.ps1)
HA_TOKEN_FILE = CONF / "ha-token"  # the HA long-lived token (written by install.ps1, never printed)
STATE_FILE = ROOT / "var/lib/gedara-home/state.json"
SERVERS = {
    "gedara": "https://ltzlsxupcsamwtgqfejg.supabase.co/functions/v1/home-agent",
    "gedara-staging": "https://ebtvpsrehwdxepayqwma.supabase.co/functions/v1/home-agent",
}
try:
    TZ = ZoneInfo("Asia/Colombo")
except ZoneInfoNotFoundError:  # no tz database (tests on Windows); Sri Lanka has no daylight saving
    TZ = timezone(timedelta(hours=5, minutes=30))

ENTITY_ID = re.compile(r"^[a-z_]{1,30}\.[a-z0-9_]{1,120}$")
OPENING_CLASSES = {"door", "window", "opening", "garage_door"}
PRESENCE_CLASSES = {"motion", "occupancy", "presence"}
# Sent within ~1 s (alerts, the House page); the rest is batched every QUIET_EVERY seconds.
URGENT_KINDS = {"door", "window", "light", "switch", "climate", "tv"}
QUIET_EVERY = 30.0
SENSOR_EVERY = 300.0  # a sensor value goes to the log at most every 5 min, sooner if it moves enough
MAX_PENDING_EVENTS = 2000  # kept while the internet is down (the oldest go first)
# The whole list of what the bridge will ever ask Home Assistant to do.
ALLOWED = {
    ("switch", "turn_on"), ("switch", "turn_off"),
    ("light", "turn_on"), ("light", "turn_off"),
    ("climate", "turn_on"), ("climate", "turn_off"), ("climate", "set_temperature"), ("climate", "set_hvac_mode"),
    # Phase 8c: the TV (media_player from androidtv_remote). key / open_app go to its remote.* entity.
    ("media_player", "turn_on"), ("media_player", "turn_off"), ("media_player", "play_pause"),
    ("media_player", "volume_up"), ("media_player", "volume_down"), ("media_player", "volume_mute"),
    ("media_player", "key"), ("media_player", "open_app"),
}
TV_PLATFORM = "androidtv_remote"
TV_KEYS = {"DPAD_UP", "DPAD_DOWN", "DPAD_LEFT", "DPAD_RIGHT", "DPAD_CENTER", "BACK", "HOME", "SETTINGS", "ESCAPE", "CHANNEL_UP", "CHANNEL_DOWN"}  # ESCAPE = the remote's Exit
# Gedara's app name → what HA's remote.turn_on opens (its `activity`). Links, not package names:
# the Xiaomi TV ignored a bare package (HA accepted it, nothing opened) but opens these links in the
# app (tested from HA Developer Tools, 2026-12-20). None: not known yet, refused until it is.
# Dialog Play answers no link, so its Play Store page opens (with Open already selected) and the
# bridge presses OK a moment later (TV_THEN_OK).
TV_APPS: dict[str, str | None] = {
    "youtube": "https://www.youtube.com",
    "netflix": "https://www.netflix.com/title",
    "apple_tv": "https://tv.apple.com",
    "prime_video": "https://app.primevideo.com",
    "dialog_play": "https://play.google.com/store/apps/details?id=com.dialog.app.atv",
}
TV_THEN_OK = {"dialog_play"}
TV_OK_AFTER_S = 3.0
TV_SERVICES = {"turn_on": "turn_on", "turn_off": "turn_off", "play_pause": "media_play_pause",
               "volume_up": "volume_up", "volume_down": "volume_down"}
CLIMATE_ATTRS = ("current_temperature", "temperature", "min_temp", "max_temp", "target_temp_step", "hvac_modes")
ROOM_TEMP_EVERY = 300.0  # seconds between room-temperature-only reports of an AC
MAX_CATALOG = 400


def log(msg: str) -> None:
    print(f"{datetime.now(TZ):%H:%M:%S} {msg}", flush=True)


class Refused(Exception):
    """A command the bridge will not pass to Home Assistant."""


# ── Pure helpers (unit-tested in test_bridge.py) ──────────────────────────────
def kind_of(entity_id: str, attrs: dict, platform: str | None = None) -> str | None:
    """What Gedara shows, else None: door / window (any integration), light / switch / climate, and
    (Phase 8b) from ESPHome devices only — so a camera's motion sensors never come — presence
    (motion / occupancy / presence), other binary sensors (binary) and numeric sensors (sensor)."""
    if not ENTITY_ID.match(entity_id):
        return None
    domain = entity_id.split(".", 1)[0]
    if domain in ("light", "switch", "climate"):
        return domain
    if domain == "media_player":
        return "tv" if platform == TV_PLATFORM else None
    dc = str(attrs.get("device_class") or "")
    if domain == "binary_sensor":
        if dc == "window":
            return "window"
        if dc in ("door", "garage_door"):
            return "door"
        if dc == "opening":
            name = str(attrs.get("friendly_name") or entity_id).lower()
            return "window" if "window" in name else "door"
        if platform == "esphome":
            return "presence" if dc in PRESENCE_CLASSES else "binary"
        return None
    if domain == "sensor" and platform == "esphome" and (attrs.get("unit_of_measurement") or attrs.get("state_class")):
        return "sensor"
    return None


def area_of(entity: dict | None, devices: dict[str, dict], areas: dict[str, str]) -> str | None:
    """The entity's own area, else its device's area, as the area's name."""
    if not entity:
        return None
    area_id = entity.get("area_id") or (devices.get(entity.get("device_id") or "") or {}).get("area_id")
    name = areas.get(area_id or "")
    return name[:60] if name else None


def build_catalog(states: list[dict], entities: list[dict], devices: list[dict], areas: list[dict]) -> list[dict]:
    """What Gedara may show, from HA's get_states + the entity / device / area registries.
    Disabled, hidden, and configuration / diagnostic entities are left out."""
    reg = {e.get("entity_id"): e for e in entities if isinstance(e, dict)}
    devs = {d.get("id"): d for d in devices if isinstance(d, dict)}
    area_names = {a.get("area_id"): str(a.get("name") or "") for a in areas if isinstance(a, dict)}
    out = []
    for s in states:
        eid = str(s.get("entity_id") or "")
        attrs = s.get("attributes") or {}
        e = reg.get(eid)
        platform = str(e.get("platform"))[:40] if e and e.get("platform") else None
        kind = kind_of(eid, attrs, platform)
        if not kind:
            continue
        if e and (e.get("disabled_by") or e.get("hidden_by") or e.get("entity_category") in ("config", "diagnostic")):
            continue
        name = str(attrs.get("friendly_name") or eid)[:100].strip() or eid
        item = {"entity_id": eid, "domain": eid.split(".", 1)[0], "kind": kind, "name": name,
                "area": area_of(e, devs, area_names)}
        if attrs.get("device_class"):
            item["device_class"] = str(attrs["device_class"])[:30]
        if platform:
            item["platform"] = platform
        if kind == "sensor" and attrs.get("unit_of_measurement"):
            item["unit"] = str(attrs["unit_of_measurement"])[:12]
        out.append(item)
    out.sort(key=lambda i: i["entity_id"])
    return out[:MAX_CATALOG]


def tv_remotes(catalog: list[dict], entities: list[dict]) -> dict[str, str]:
    """Each reported TV (media_player) → the remote.* entity of the same HA device, from the same
    integration. Kept on the Pi: Gedara only ever names the media_player."""
    reg = {e.get("entity_id"): e for e in entities if isinstance(e, dict)}
    remote_by_device: dict[str, str] = {}
    for e in entities:
        if not isinstance(e, dict):
            continue
        eid = str(e.get("entity_id") or "")
        if (eid.startswith("remote.") and ENTITY_ID.match(eid) and e.get("platform") == TV_PLATFORM
                and e.get("device_id") and not e.get("disabled_by")):
            remote_by_device.setdefault(str(e["device_id"]), eid)
    out = {}
    for c in catalog:
        if c.get("kind") != "tv":
            continue
        dev = (reg.get(c["entity_id"]) or {}).get("device_id")
        if dev and str(dev) in remote_by_device:
            out[c["entity_id"]] = remote_by_device[str(dev)]
    return out


def _num(v) -> float | None:
    return float(v) if isinstance(v, (int, float)) and not isinstance(v, bool) and -50 <= v <= 100 else None


def state_report(s: dict) -> dict:
    """One entity's state for Gedara: HA's state, when it changed, and (AC only) the shown attributes."""
    eid = str(s.get("entity_id") or "")
    r = {"entity_id": eid, "state": str(s.get("state") or "unknown")[:30]}
    changed = s.get("last_changed")
    if isinstance(changed, str) and re.match(r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?([+-]\d\d:\d\d|Z)$", changed):
        r["changed_at"] = changed
    if eid.startswith("climate."):
        a = s.get("attributes") or {}
        attrs = {}
        for k in CLIMATE_ATTRS[:-1]:
            v = _num(a.get(k))
            if v is not None:
                attrs[k] = v
        modes = a.get("hvac_modes")
        if isinstance(modes, list):
            attrs["hvac_modes"] = [str(m)[:20] for m in modes if isinstance(m, str)][:10]
        r["attrs"] = attrs
    elif eid.startswith("media_player."):
        a = s.get("attributes") or {}
        attrs = {}
        name = a.get("app_name")
        if isinstance(name, str) and name.strip():
            attrs["app_name"] = name.strip()[:40]
        if isinstance(a.get("is_volume_muted"), bool):
            attrs["is_volume_muted"] = a["is_volume_muted"]
        v = a.get("volume_level")
        if isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v <= 1:
            attrs["volume_level"] = round(float(v), 3)
        r["attrs"] = attrs
    return r


def plan_call(cmd: dict, known: dict[str, dict], remotes: dict[str, str] | None = None) -> tuple[str, str, dict, str]:
    """Gedara's command → (domain, service, service_data, target entity) for HA, or Refused. `known`
    is the latest HA state of every entity the bridge reported (entity_id → state object); `remotes`
    each TV's remote.* entity (tv_remotes)."""
    eid = str(cmd.get("entity_id") or "")
    action = str(cmd.get("action") or "")
    args = cmd.get("args") if isinstance(cmd.get("args"), dict) else {}
    if not ENTITY_ID.match(eid) or eid not in known:
        raise Refused("not something this bridge reports")
    domain = eid.split(".", 1)[0]
    if (domain, action) not in ALLOWED:
        raise Refused(f"{domain}.{action} is not allowed from Gedara")
    attrs = known[eid].get("attributes") or {}
    if action == "set_temperature":
        t = args.get("temperature")
        if not isinstance(t, (int, float)) or isinstance(t, bool):
            raise Refused("temperature must be a number")
        lo = _num(attrs.get("min_temp"))
        hi = _num(attrs.get("max_temp"))
        lo = 16.0 if lo is None else lo
        hi = 32.0 if hi is None else hi
        if t < lo or t > hi or round(t * 2) != t * 2:
            raise Refused(f"temperature must be {lo:g} to {hi:g} in half degrees")
        return domain, action, {"temperature": float(t)}, eid
    if action == "set_hvac_mode":
        mode = args.get("hvac_mode")
        modes = attrs.get("hvac_modes") if isinstance(attrs.get("hvac_modes"), list) else []
        if not isinstance(mode, str) or mode not in modes:
            raise Refused(f"this AC has no mode {mode!r}")
        return domain, action, {"hvac_mode": mode}, eid
    if domain == "media_player":
        return plan_tv(eid, action, args, attrs, remotes or {})
    return domain, action, {}, eid


def plan_tv(eid: str, action: str, args: dict, attrs: dict, remotes: dict[str, str]) -> tuple[str, str, dict, str]:
    """A TV command (Phase 8c). Keys and apps only from the fixed lists, sent to the TV's own remote."""
    if action in TV_SERVICES:
        return "media_player", TV_SERVICES[action], {}, eid
    if action == "volume_mute":
        return "media_player", "volume_mute", {"is_volume_muted": attrs.get("is_volume_muted") is not True}, eid
    remote = remotes.get(eid)
    if not remote:
        raise Refused("this TV has no remote entity in Home Assistant")
    if action == "key":
        key = args.get("key")
        if not isinstance(key, str) or key not in TV_KEYS:
            raise Refused(f"the key {key!r} is not allowed from Gedara")
        return "remote", "send_command", {"command": key}, remote
    if action == "open_app":
        app = args.get("app")
        package = TV_APPS.get(app) if isinstance(app, str) else None
        if not package:
            raise Refused(f"the app {app!r} is not allowed from Gedara (or its id isn't known yet)")
        return "remote", "turn_on", {"activity": package}, remote
    raise Refused(f"media_player.{action} is not allowed from Gedara")


def then_ok(cmd: dict, target: str) -> tuple[str, str, dict, str] | None:
    """After opening an app that only has a store page (Dialog Play): OK on its remote, which
    presses the page's Open button. None for everything else."""
    args = cmd.get("args") if isinstance(cmd.get("args"), dict) else {}
    if cmd.get("action") == "open_app" and args.get("app") in TV_THEN_OK and target.startswith("remote."):
        return "remote", "send_command", {"command": "DPAD_CENTER"}, target
    return None


class Throttle:
    """Which state changes to send now. Everything at once, except an AC whose only change is the
    room temperature: that at most every ROOM_TEMP_EVERY seconds (the latest value wins)."""

    def __init__(self, every: float = ROOM_TEMP_EVERY):
        self.every = every
        self.sent: dict[str, tuple[dict, float]] = {}

    @staticmethod
    def _quiet_part(r: dict) -> dict:
        a = dict(r.get("attrs") or {})
        a.pop("current_temperature", None)
        return {"state": r.get("state"), "attrs": a}

    def due(self, r: dict, now: float) -> bool:
        last = self.sent.get(r["entity_id"])
        if last is None:
            return True
        prev, at = last
        if prev == r:
            return False
        if r["entity_id"].startswith("climate.") and self._quiet_part(prev) == self._quiet_part(r):
            return now - at >= self.every
        return True

    def mark(self, r: dict, now: float) -> None:
        self.sent[r["entity_id"]] = (r, now)


ISO = re.compile(r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?([+-]\d\d:\d\d|Z)$")


def iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def event_of(old: dict | None, new: dict) -> dict | None:
    """A change for the house log, with Home Assistant's own time; None when the state is the same
    (an attribute changed, e.g. a light's brightness)."""
    state = str(new.get("state") or "unknown")[:30]
    if old is not None and str(old.get("state") or "unknown")[:30] == state:
        return None
    at = new.get("last_changed")
    return {"entity_id": str(new.get("entity_id") or ""), "state": state, "at": at if isinstance(at, str) and ISO.match(at) else iso_now()}


class SensorGate:
    """A sensor's value goes to Gedara (the log and the House page) at most every SENSOR_EVERY
    seconds, sooner when it moves enough: 0.5 ° for temperatures, 2 points for %, else 10 %."""

    def __init__(self, every: float = SENSOR_EVERY):
        self.every = every
        self.last: dict[str, tuple[float, float]] = {}

    @staticmethod
    def threshold(unit: str | None, value: float) -> float:
        if unit in ("°C", "°F", "K"):
            return 0.5
        if unit == "%":
            return 2.0
        return max(abs(value) * 0.10, 0.01)

    def due(self, entity_id: str, state: str, unit: str | None, now: float) -> bool:
        try:
            v = float(state)
        except (TypeError, ValueError):
            return True  # unavailable / unknown: say so once (only changes reach here)
        last = self.last.get(entity_id)
        if last is None:
            return True
        lv, at = last
        return now - at >= self.every or abs(v - lv) >= self.threshold(unit, lv)

    def mark(self, entity_id: str, state: str, now: float) -> None:
        try:
            self.last[entity_id] = (float(state), now)
        except (TypeError, ValueError):
            self.last.pop(entity_id, None)


def ws_url(base: str) -> str:
    """http(s)://host:8123 → ws(s)://host:8123/api/websocket."""
    b = base.strip().rstrip("/")
    if not re.match(r"^https?://[A-Za-z0-9.\-]+(:\d{1,5})?$", b):
        raise ValueError("the Home Assistant address must look like http://homeassistant.local:8123")
    return ("wss://" + b[8:] if b.startswith("https://") else "ws://" + b[7:]) + "/api/websocket"


# ── Files ─────────────────────────────────────────────────────────────────────
def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def save_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data), encoding="utf-8")
    os.replace(tmp, path)


def read_secret(path: Path, length: int | None = None) -> str | None:
    try:
        v = path.read_text(encoding="ascii").strip()
    except (OSError, UnicodeDecodeError):
        return None
    if not v or (length and len(v) != length):
        return None
    return v


def server_url() -> str:
    try:
        name = SERVER_FILE.read_text(encoding="ascii").strip()
    except OSError:
        name = "gedara"
    return SERVERS.get(name, SERVERS["gedara"])


# ── Gedara (HTTPS) ────────────────────────────────────────────────────────────
CTX = ssl.create_default_context()  # system CA store: certificates are always checked


class HttpError(Exception):
    def __init__(self, status: int, body: dict | None):
        super().__init__(f"HTTP {status} {body.get('error') if body else ''}")
        self.status = status
        self.body = body or {}


def post(url: str, body: dict, key: str | None, timeout: float) -> dict:
    data = json.dumps(body).encode()
    req = urllib.request.Request(url, data=data, method="POST", headers={"Content-Type": "application/json", "User-Agent": AGENT})
    if key:
        req.add_header("X-Gedara-Device", key)
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=CTX) as res:
            return json.loads(res.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            parsed = json.loads(e.read() or b"{}")
        except ValueError:
            parsed = None
        raise HttpError(e.code, parsed) from None


# ── Home Assistant (websocket) ────────────────────────────────────────────────
class HomeAssistant:
    """One websocket to HA: request/response by id, events to on_event. Reconnects by itself."""

    def __init__(self, url: str, token: str, on_event, on_connect):
        self.url = url
        self._token = token
        self.on_event = on_event
        self.on_connect = on_connect
        self.ws = None
        self.version: str | None = None
        self.state = "connecting"
        self.next_id = 1
        self.waiting: dict[int, dict] = {}
        self.lock = threading.Lock()
        self.send_lock = threading.Lock()

    def _open(self) -> None:
        import websocket  # noqa: PLC0415 — python3-websocket (websocket-client)

        ws = websocket.create_connection(self.url, timeout=15)
        hello = json.loads(ws.recv())
        if hello.get("type") != "auth_required":
            raise ConnectionError("not a Home Assistant websocket")
        ws.send(json.dumps({"type": "auth", "access_token": self._token}))
        r = json.loads(ws.recv())
        if r.get("type") != "auth_ok":
            ws.close()
            self.state = "auth_failed"
            raise PermissionError("Home Assistant refused the token")
        self.version = str(r.get("ha_version") or "")[:20] or None
        ws.settimeout(60)
        self.ws = ws
        self.state = "connected"

    def request(self, msg: dict, timeout: float = 20) -> dict:
        """Send a command and wait for its result (raises on HA errors)."""
        if not self.ws:
            raise ConnectionError("not connected to Home Assistant")
        ev = threading.Event()
        with self.lock:
            mid = self.next_id
            self.next_id += 1
            self.waiting[mid] = {"ev": ev}
        with self.send_lock:
            self.ws.send(json.dumps({**msg, "id": mid}))
        if not ev.wait(timeout):
            with self.lock:
                self.waiting.pop(mid, None)
            raise TimeoutError("Home Assistant didn't answer")
        with self.lock:
            res = self.waiting.pop(mid)["res"]
        if not res.get("success"):
            err = res.get("error") or {}
            raise RuntimeError(f"HA: {str(err.get('message') or err.get('code') or 'refused')[:150]}")
        return res

    def _reader(self) -> None:
        while True:
            raw = self.ws.recv()
            if not raw:
                raise ConnectionError("Home Assistant closed the connection")
            msg = json.loads(raw)
            if msg.get("type") == "result":
                with self.lock:
                    w = self.waiting.get(msg.get("id"))
                    if w is not None:
                        w["res"] = msg
                        w["ev"].set()
            elif msg.get("type") == "event":
                self.on_event(msg.get("event") or {})
            elif msg.get("type") == "pong":
                pass

    def loop(self) -> None:
        backoff = 2.0
        while True:
            try:
                self.state = "connecting"
                self._open()
                backoff = 2.0
                log(f"[HA] connected (Home Assistant {self.version or '?'})")
                threading.Thread(target=self.on_connect, daemon=True).start()
                self._reader()
            except PermissionError as e:
                log(f"[HA] {e}: make a new token (docs/home-assistant/setup.md) and run install.ps1 -Home again")
                time.sleep(300)
                continue
            except Exception as e:  # noqa: BLE001 — HA restarting or the network down: try again, slower
                if self.state != "auth_failed":
                    self.state = "unreachable"
                log(f"[HA] {e.__class__.__name__}: {e}")
            finally:
                ws, self.ws = self.ws, None
                if ws is not None:
                    try:
                        ws.close()
                    except Exception:  # noqa: BLE001
                        pass
                with self.lock:  # nobody waits for an answer from a closed socket
                    for w in self.waiting.values():
                        w["res"] = {"success": False, "error": {"message": "connection to Home Assistant lost"}}
                        w["ev"].set()
            time.sleep(backoff)
            backoff = min(60.0, backoff * 2) * (0.8 + 0.4 * random.random())

    def keepalive(self) -> None:
        while True:
            time.sleep(30)
            try:
                if self.ws:
                    with self.lock:
                        mid = self.next_id
                        self.next_id += 1
                    with self.send_lock:
                        self.ws.send(json.dumps({"id": mid, "type": "ping"}))
            except Exception:  # noqa: BLE001 — the reader notices a dead socket
                pass


def read_house(ha: "HomeAssistant") -> tuple[list[dict], list[dict], dict[str, str]]:
    """(catalog, states, TV → remote) from HA. The registries only give rooms: if HA refuses one (an older HA,
    or a user without the right), everything still works and shows under "Other"."""
    states = ha.request({"type": "get_states"}).get("result") or []
    regs = []
    for kind in ("config/entity_registry/list", "config/device_registry/list", "config/area_registry/list"):
        try:
            regs.append(ha.request({"type": kind}).get("result") or [])
        except RuntimeError as e:
            log(f"[HA] {kind}: {e} (rooms may be missing)")
            regs.append([])
    catalog = build_catalog(states, *regs)
    return catalog, states, tv_remotes(catalog, regs[0])


# ── The bridge ────────────────────────────────────────────────────────────────
class Bridge:
    def __init__(self, key: str, ha_url: str, ha_token: str):
        self.key = key
        self.url = server_url()
        self.started = time.time()
        self.ha = HomeAssistant(ws_url(ha_url), ha_token, self.on_event, self.on_connect)
        self.known: dict[str, dict] = {}  # entity_id → HA state object, for what we report
        self.catalog: list[dict] = []
        self.catalog_dirty = False
        self.throttle = Throttle()
        self.gate = SensorGate()
        self.kinds: dict[str, str] = {}  # entity_id → kind, from the catalog
        self.remotes: dict[str, str] = {}  # TV media_player → its remote.* entity (never sent to Gedara)
        self.units: dict[str, str | None] = {}
        self.pending_states: dict[str, dict] = {}
        self.events: list[dict] = []  # changes for the house log, oldest first
        self.quiet_since: float | None = None  # when the oldest not-urgent change was queued
        self.done: list[dict] = []
        self.lock = threading.Lock()
        self.report_now = threading.Event()
        self.refresh = threading.Event()

    # HA side ──────────────────────────────────────────────────────────────────
    def on_connect(self) -> None:
        try:
            for ev in ("state_changed", "entity_registry_updated", "device_registry_updated", "area_registry_updated"):
                self.ha.request({"type": "subscribe_events", "event_type": ev})
            self.load_all()
        except Exception as e:  # noqa: BLE001
            log(f"[HA] setup: {e}")

    def load_all(self) -> None:
        catalog, states, remotes = read_house(self.ha)
        ids = {c["entity_id"] for c in catalog}
        with self.lock:
            self.catalog = catalog
            self.catalog_dirty = True
            self.known = {s["entity_id"]: s for s in states if s.get("entity_id") in ids}
            self.kinds = {c["entity_id"]: c["kind"] for c in catalog}
            self.units = {c["entity_id"]: c.get("unit") for c in catalog}
            self.remotes = remotes
            self.throttle = Throttle()  # Gedara gets every state again with the new catalog
            self.pending_states = {eid: state_report(s) for eid, s in self.known.items()}
        log(f"[HA] {len(catalog)} doors, windows, lights, switches, ACs, TVs and sensors")
        self.report_now.set()

    def on_event(self, event: dict) -> None:
        kind = event.get("event_type")
        if kind in ("entity_registry_updated", "device_registry_updated", "area_registry_updated"):
            self.refresh.set()  # a new sensor, a renamed room …: read everything again (debounced)
            return
        if kind != "state_changed":
            return
        data = event.get("data") or {}
        new = data.get("new_state")
        eid = data.get("entity_id")
        now = time.time()
        with self.lock:
            if not new or eid not in self.known:
                return
            old = self.known.get(eid)
            self.known[eid] = new
            kind = self.kinds.get(eid)
            ev = event_of(old, new)
            if kind == "sensor":
                # Values arrive every few seconds: only some go (the log and the House page agree).
                if ev is None or not self.gate.due(eid, ev["state"], self.units.get(eid), now):
                    return
                self.gate.mark(eid, ev["state"], now)
            self.pending_states[eid] = state_report(new)
            if ev is not None:
                self.events.append(ev)
                del self.events[:-MAX_PENDING_EVENTS]
            urgent = kind in URGENT_KINDS
            if not urgent and self.quiet_since is None:
                self.quiet_since = now
        if urgent:
            self.report_now.set()

    def refresher(self) -> None:
        while True:
            self.refresh.wait()
            time.sleep(5)  # HA sends a burst of registry events: read once
            self.refresh.clear()
            try:
                self.load_all()
            except Exception as e:  # noqa: BLE001
                log(f"[HA] refresh: {e}")

    # Gedara side ──────────────────────────────────────────────────────────────
    def status(self) -> dict:
        out = {"ha": self.ha.state, "entities": len(self.catalog)}
        if self.ha.version:
            out["ha_version"] = self.ha.version
        return out

    def sync(self, wait: bool) -> dict:
        now = time.time()
        with self.lock:
            body: dict = {"action": "sync", "v": 1, "agent": AGENT, "up": int(now - self.started), "status": self.status()}
            if self.catalog_dirty and self.ha.state == "connected":
                body["catalog"] = self.catalog
                body["catalog_full"] = True
            due = [r for r in self.pending_states.values() if self.throttle.due(r, now)]
            if due:
                body["states"] = due[:400]
            done, self.done = self.done[:50], self.done[50:]
            if done:
                body["done"] = done
            events = self.events[:400]
            if events:
                body["events"] = events
            body["wait"] = WAIT_S if wait and not (due or done or events or "catalog" in body) else False
        try:
            reply = post(self.url, body, self.key, timeout=WAIT_S + 20 if body["wait"] else 20)
        except Exception:
            with self.lock:  # nothing is lost: the results go again next time
                self.done[:0] = done
            raise
        with self.lock:
            if "catalog" in body:
                self.catalog_dirty = False
            for r in body.get("states", []):
                self.throttle.mark(r, now)
                if self.pending_states.get(r["entity_id"]) == r:
                    del self.pending_states[r["entity_id"]]
            if events:
                del self.events[: len(events)]
            if not self.events and not any(self.kinds.get(e) not in URGENT_KINDS for e in self.pending_states):
                self.quiet_since = None
            if reply.get("need_catalog"):
                self.catalog_dirty = True
        for c in reply.get("commands") or []:
            threading.Thread(target=self.run_command, args=(c,), daemon=True).start()
        return reply

    def run_command(self, c: dict) -> None:
        ok, err, after = True, None, None
        try:
            with self.lock:
                known = dict(self.known)
                remotes = dict(self.remotes)
            domain, service, data, target = plan_call(c, known, remotes)
            self.ha.request({"type": "call_service", "domain": domain, "service": service,
                             "target": {"entity_id": target}, "service_data": data}, timeout=15)
            log(f"[CMD] {c['entity_id']} {c['action']} {data or ''}")
            after = then_ok(c, target)
        except Refused as e:
            ok, err = False, f"refused by the bridge: {e}"[:200]
            log(f"[CMD] refused {c.get('entity_id')} {c.get('action')}: {e}")
        except Exception as e:  # noqa: BLE001
            ok, err = False, str(e)[:200]
            log(f"[CMD] {c.get('entity_id')} {c.get('action')} failed: {err}")
        with self.lock:
            self.done.append({"id": c["id"], "ok": ok, **({"error": err} if err else {})})
        self.report_now.set()
        if after:  # Gedara already has its answer; the OK follows once the store page is up
            time.sleep(TV_OK_AFTER_S)
            try:
                d, s, data, target = after
                self.ha.request({"type": "call_service", "domain": d, "service": s,
                                 "target": {"entity_id": target}, "service_data": data}, timeout=15)
                log(f"[CMD] {c['entity_id']} OK after opening {c['args'].get('app')}")
            except Exception as e:  # noqa: BLE001
                log(f"[CMD] OK after opening failed: {e}")

    def has_news(self) -> bool:
        """Something to send now: results, a new catalog, an urgent change (doors, windows, lights,
        switches, the AC), or not-urgent ones (people, sensors) waiting QUIET_EVERY seconds."""
        now = time.time()
        with self.lock:
            if self.done or (self.catalog_dirty and self.ha.state == "connected"):
                return True
            if any(self.kinds.get(e["entity_id"]) in URGENT_KINDS for e in self.events):
                return True
            if any(self.kinds.get(eid) in URGENT_KINDS and self.throttle.due(r, now) for eid, r in self.pending_states.items()):
                return True
            return self.quiet_since is not None and now - self.quiet_since >= QUIET_EVERY

    def reporter(self) -> None:
        """Changes go in a short sync ~1 s after they happen; AC room temperatures wait (Throttle).
        Nothing to say → no request (the long-poll already carries the bridge's status)."""
        while True:
            self.report_now.wait(timeout=10)  # the timeout lets batched and throttled changes go when due
            self.report_now.clear()
            time.sleep(1.0)  # a window and its light change together: one report
            if not self.has_news():
                continue
            try:
                self.sync(wait=False)
            except Exception as e:  # noqa: BLE001
                log(f"[NET] report: {e}")
                time.sleep(5)
                self.report_now.set()

    def run(self) -> None:
        log(f"{AGENT} → {self.url.split('//')[1].split('.')[0]}")
        for fn in (self.ha.loop, self.ha.keepalive, self.refresher, self.reporter):
            threading.Thread(target=fn, daemon=True).start()
        backoff = 1.0
        while True:
            try:
                self.sync(wait=True)
                backoff = 1.0
            except HttpError as e:
                if e.status == 401:
                    log("[NET] Gedara doesn't know this bridge any more (removed?). Pair it again: install.ps1 -Home")
                    time.sleep(300)
                else:
                    log(f"[NET] {e}")
                    time.sleep(backoff)
                    backoff = min(60.0, backoff * 2) * (0.8 + 0.4 * random.random())
            except Exception as e:  # noqa: BLE001 — internet down: try again, slower and slower
                log(f"[NET] {e.__class__.__name__}: {e}")
                time.sleep(backoff)
                backoff = min(60.0, backoff * 2) * (0.8 + 0.4 * random.random())


# ── CLI ───────────────────────────────────────────────────────────────────────
def cmd_pair() -> int:
    key = read_secret(KEY_FILE, 43)
    if not key:
        key = secrets.token_urlsafe(32)[:43]
        CONF.mkdir(parents=True, exist_ok=True)
        fd = os.open(KEY_FILE, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, "w", encoding="ascii") as f:
            f.write(key)
        if hasattr(os, "geteuid") and os.geteuid() == 0:
            try:
                shutil.chown(KEY_FILE, "gedara-home", "gedara-home")  # only the service reads it
            except (LookupError, OSError):
                pass
    url = server_url()
    try:
        r = post(url, {"action": "pair_start", "key_hash": hashlib.sha256(key.encode()).hexdigest(), "hint": key[-4:], "agent": AGENT}, None, 20)
    except HttpError as e:
        if e.status == 404:
            name = url.split("//")[1].split(".")[0]
            print(f"PROBLEM: this Gedara ({'the real site' if name == SERVERS['gedara'].split('//')[1].split('.')[0] else 'the preview'}) "
                  "doesn't have the Home Assistant part yet. To try it on the preview first, run the installer again "
                  "with -Server gedara-staging at the end.")
            return 1
        raise
    if r.get("status") == "paired":
        p = post(url, {"action": "pair_poll"}, key, 20)
        print(f"PAIRED: already paired as '{p.get('name')}' in '{p.get('household')}'")
        return 0
    code = r["code"]
    print("")
    print("  ┌──────────────────────────────────────────────┐")
    print(f"  │   Pairing code:   {code[:4]} {code[4:]}                  │")
    print("  └──────────────────────────────────────────────┘")
    print("  In Gedara: Settings › Devices › Home Assistant › Connect, type this code.")
    print("  (It works for 10 minutes.) Waiting…", flush=True)
    until = time.time() + 600
    while time.time() < until:
        time.sleep(3)
        p = post(url, {"action": "pair_poll"}, key, 20)
        if p.get("status") == "paired":
            print(f"PAIRED: '{p.get('name')}' in the household '{p.get('household')}'. If that's not your household, remove it there.")
            return 0
        if p.get("status") == "expired":
            break
    print("PROBLEM: the code expired. Run this again for a new one.")
    return 1


def cmd_check_ha() -> int:
    """Used by the installer: can we reach HA with the token? Prints counts only, never the token."""
    base = read_secret(HA_URL_FILE)
    token = read_secret(HA_TOKEN_FILE)
    if not base or not token:
        print("PROBLEM: no Home Assistant address or token on this Pi yet (install.ps1 -Home asks for them)")
        return 1
    try:
        url = ws_url(base)
    except ValueError as e:
        print(f"PROBLEM: {e}")
        return 1
    got: dict = {}

    def connected():
        try:
            got["catalog"] = read_house(ha)[0]
        except Exception as e:  # noqa: BLE001
            got["error"] = str(e)
        done.set()

    done = threading.Event()
    ha = HomeAssistant(url, token, lambda _e: None, connected)
    threading.Thread(target=ha.loop, daemon=True).start()
    done.wait(40)
    if ha.state == "auth_failed":
        print("PROBLEM: Home Assistant refused the token. Make a new one (docs/home-assistant/setup.md, step 2).")
        return 1
    if "catalog" not in got:
        print(f"PROBLEM: can't reach Home Assistant at {base} ({got.get('error') or ha.state}). Is the address right?")
        return 1
    kinds: dict[str, int] = {}
    for c in got["catalog"]:
        kinds[c["kind"]] = kinds.get(c["kind"], 0) + 1
    rooms = sorted({c["area"] for c in got["catalog"] if c["area"]})
    print(f"OK: Home Assistant {ha.version or '?'}; found " + ", ".join(f"{n} {k}" for k, n in sorted(kinds.items()))
          + (f"; rooms: {', '.join(rooms)}" if rooms else ""))
    return 0


def write_private(path: Path, value: str) -> None:
    """A file only root and the gedara-home service can read (0640 root:gedara-home)."""
    CONF.mkdir(parents=True, exist_ok=True)
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o640)
    with os.fdopen(fd, "w", encoding="ascii") as f:
        f.write(value)
    os.chmod(path, 0o640)
    if hasattr(os, "geteuid") and os.geteuid() == 0:
        try:
            shutil.chown(path, "root", "gedara-home")
        except (LookupError, OSError):
            pass


def cmd_setup_ha() -> int:
    """Asks (on the Pi, in the installer's window) for Home Assistant's address and the token, then
    checks them. The token is typed hidden and written only to HA_TOKEN_FILE; it is never shown."""
    import getpass  # noqa: PLC0415

    old = read_secret(HA_URL_FILE) or "http://homeassistant.local:8123"
    print("")
    print("  Home Assistant's address on the home network (Enter keeps the one shown).")
    while True:
        base = input(f"  Address [{old}]: ").strip() or old
        if re.match(r"^[A-Za-z0-9.\-]+(:\d{1,5})?$", base):
            base = "http://" + base  # typed without http://
        if ":" not in base.split("//", 1)[-1]:
            base += ":8123"
        try:
            ws_url(base)
            break
        except ValueError as e:
            print(f"  {e}")
    write_private(HA_URL_FILE, base.rstrip("/"))
    have = read_secret(HA_TOKEN_FILE)
    if have and input("  Keep the Home Assistant token this Pi already has? [Y/n]: ").strip().lower() in ("", "y", "yes"):
        pass
    else:
        print("  Paste the long-lived token of the 'Gedara' user in Home Assistant (right-click pastes;")
        print("  nothing shows while you paste, that's normal), then press Enter.")
        token = getpass.getpass("  Token: ").strip()
        if not re.match(r"^[A-Za-z0-9._\-]{20,600}$", token):
            print("PROBLEM: that doesn't look like a Home Assistant token. Run install.ps1 -Home again.")
            return 1
        write_private(HA_TOKEN_FILE, token)
        token = None
    return cmd_check_ha()


def cmd_status() -> int:
    print(json.dumps({"agent": AGENT, "server": server_url().split("//")[1].split(".")[0],
                      "paired_key": bool(read_secret(KEY_FILE, 43)), "ha_address": read_secret(HA_URL_FILE),
                      "ha_token": bool(read_secret(HA_TOKEN_FILE))}, indent=2))
    return 0


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(prog="gedara-home")
    ap.add_argument("command", choices=["pair", "setup-ha", "check-ha", "status", "run"])
    a = ap.parse_args(argv)
    if a.command == "pair":
        return cmd_pair()
    if a.command == "setup-ha":
        return cmd_setup_ha()
    if a.command == "check-ha":
        return cmd_check_ha()
    if a.command == "status":
        return cmd_status()
    key = read_secret(KEY_FILE, 43)
    base = read_secret(HA_URL_FILE)
    token = read_secret(HA_TOKEN_FILE)
    if not key or not base or not token:
        log("not set up yet: run install.ps1 -Home on the PC")
        time.sleep(60)
        return 1
    Bridge(key, base, token).run()
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
