import type { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';

import { httpError } from '../middleware/errorHandler.js';
import { Building } from '../models/Building.js';
import { Landmark } from '../models/Landmark.js';
import { coordsFromMapsUrl, distanceMeters, walkMinutes, type LatLng } from '../utils/geo.js';

const RADIUS_M = 600;
const MAX_LANDMARK_M = 500; // manual landmarks only show within this distance of the building
const REFRESH_MS = 30 * 24 * 60 * 60 * 1000;

const CATEGORIES: Record<string, string> = {
  grocery: 'shop~"^(supermarket|convenience|bakery|greengrocer|butcher|mall|general)$"',
  pharmacy: 'amenity~"^(pharmacy)$"',
  health: 'amenity~"^(clinic|hospital|doctors|dentist)$"',
  food: 'amenity~"^(restaurant|cafe|fast_food)$"',
  money: 'amenity~"^(bank|atm)$"',
  transport: 'highway=bus_stop',
};

const OVERPASS_ENDPOINTS = [
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

const PLACE_RADIUS_M = 1500;
const FAR_PLACE_RADIUS_M = 3000;
const CACHE_VERSION = 3;

interface OsmElement {
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}
export interface NearbyPlace {
  name: string;
  nameEn?: string;
  kind: string;
  lat: number;
  lng: number;
}

/** Notable named place kinds shown in "Around this building". */
function placeKind(t: Record<string, string>): string | null {
  const a = t.amenity;
  if (a === 'university' || a === 'college') return 'university';
  if (a === 'school' || a === 'kindergarten') return 'school';
  if (a === 'hospital' || a === 'clinic') return 'health';
  if (a === 'pharmacy') return 'pharmacy';
  if (a === 'place_of_worship') return 'worship';
  if (a === 'marketplace' || (t.shop && /^(supermarket|mall|convenience|greengrocer)$/.test(t.shop))) return 'market';
  if (a && /^(restaurant|cafe|fast_food)$/.test(a)) return 'food';
  if (a === 'bank') return 'bank';
  if (a === 'bus_station') return 'transport';
  return null;
}

async function fetchArea(p: LatLng): Promise<{ counts: Record<string, number>; places: NearbyPlace[] } | null> {
  const named = [
    'nwr["name"]["amenity"~"^(school|kindergarten|hospital|clinic|pharmacy|place_of_worship|marketplace|restaurant|cafe|fast_food|bank|bus_station)$"]',
    'nwr["name"]["shop"~"^(supermarket|mall|convenience|greengrocer)$"]',
  ]
    .map((f) => `${f}(around:${PLACE_RADIUS_M},${p.lat},${p.lng});`)
    .join('');
  const uni = `nwr["amenity"~"^(university|college)$"](around:${FAR_PLACE_RADIUS_M},${p.lat},${p.lng});`;
  const body = `[out:json][timeout:20];(${Object.entries(CATEGORIES)
    .map(([k, f]) => `nwr[${f}](around:${RADIUS_M},${p.lat},${p.lng});`)
    .join('')}${named}${uni});out tags center 600;`;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: `data=${encodeURIComponent(body)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'SuknaStudentHousing/1.0' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) continue;
      const json = (await res.json()) as { elements: OsmElement[] };
      const counts: Record<string, number> = Object.fromEntries(Object.keys(CATEGORIES).map((k) => [k, 0]));
      const seen = new Set<string>();
      const found: (NearbyPlace & { meters: number })[] = [];
      for (const el of json.elements) {
        const t = el.tags ?? {};
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (lat === undefined || lng === undefined) continue;
        const meters = distanceMeters(p, { lat, lng });
        if (meters <= RADIUS_M) {
          if (t.shop && /^(supermarket|convenience|bakery|greengrocer|butcher|mall|general)$/.test(t.shop)) counts.grocery += 1;
          else if (t.amenity === 'pharmacy') counts.pharmacy += 1;
          else if (t.amenity && /^(clinic|hospital|doctors|dentist)$/.test(t.amenity)) counts.health += 1;
          else if (t.amenity && /^(restaurant|cafe|fast_food)$/.test(t.amenity)) counts.food += 1;
          else if (t.amenity === 'bank' || t.amenity === 'atm') counts.money += 1;
          else if (t.highway === 'bus_stop') counts.transport += 1;
        }
        const kind = placeKind(t);
        const name = t['name:ar'] || t.name;
        if (!kind || !name) continue;
        if (/^(mosque|church|school|pharmacy|hospital|clinic|bank|market|restaurant|cafe|university|college)$/i.test(name.trim())) continue; // generic tag, not a real name
        if (meters > (kind === 'university' ? FAR_PLACE_RADIUS_M : PLACE_RADIUS_M)) continue;
        const key = `${kind}:${name}`;
        if (seen.has(key)) continue;
        seen.add(key);
        found.push({ name, nameEn: t['name:en'], kind, lat, lng, meters });
      }
      found.sort((x, y) => x.meters - y.meters);
      const perKind: Record<string, number> = {};
      const places: NearbyPlace[] = [];
      for (const f of found) {
        perKind[f.kind] = (perKind[f.kind] ?? 0) + 1;
        if (perKind[f.kind] > 2) continue; // keep the list varied
        places.push({ name: f.name, nameEn: f.nameEn, kind: f.kind, lat: f.lat, lng: f.lng });
        if (places.length >= 8) break;
      }
      return { counts, places };
    } catch {
      /* try the next mirror */
    }
  }
  return null;
}

function levelOf(counts: Record<string, number>): 'well_served' | 'some' | 'far' | 'unknown' {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  // OpenStreetMap is sparse in parts of Upper Egypt. No data is not the same as no services.
  if (total === 0) return 'unknown';
  const present = Object.values(counts).filter((n) => n > 0).length;
  return present >= 4 ? 'well_served' : present >= 2 ? 'some' : 'far';
}

/** GET /buildings/:id/area - public. Distance to landmarks plus nearby-services summary. */
export async function getBuildingArea(req: Request, res: Response, next: NextFunction) {
  try {
    if (!Types.ObjectId.isValid(req.params.id)) throw httpError(404, 'Building not found.');
    const building = await Building.findOne({ _id: req.params.id, isDeleted: false, isActive: true });
    if (!building) throw httpError(404, 'Building not found.');
    let here = building.location;
    if (!here && building.googleMapsUrl) {
      // Self-heal: link was saved before its format could be read; resolve it now.
      const c = await coordsFromMapsUrl(building.googleMapsUrl);
      if (c) {
        here = c;
        await Building.updateOne({ _id: building._id }, { $set: { location: c, services: null } });
      }
    }
    if (!here) {
      res.json({ success: true, data: { hasLocation: false, landmarks: [], services: null } });
      return;
    }

    const lm = await Landmark.find({ isActive: true });
    const landmarks = lm
      .map((l) => {
        const meters = distanceMeters(here, { lat: l.lat, lng: l.lng });
        return { name: l.name, type: l.type, meters, walkMinutes: walkMinutes(meters) };
      })
      .filter((l) => l.meters <= MAX_LANDMARK_M)
      .sort((a, b) => a.meters - b.meters)
      .slice(0, 3);

    type Svc = { computedAt: Date; counts: Record<string, number>; level: string; places?: NearbyPlace[]; v?: number };
    let services = building.services as Svc | null;
    if (!services || services.v !== CACHE_VERSION || Date.now() - new Date(services.computedAt).getTime() > REFRESH_MS) {
      const data = await fetchArea(here);
      if (data) {
        services = { computedAt: new Date(), counts: data.counts, level: levelOf(data.counts), places: data.places, v: CACHE_VERSION };
        await Building.updateOne({ _id: building._id }, { $set: { services } });
      }
    }
    const out = services ? { computedAt: services.computedAt, counts: services.counts, level: levelOf(services.counts) } : null; // re-derive so old caches pick up rule changes
    // Merge notable OpenStreetMap places with the manual landmarks; manual ones win duplicates.
    const manual = landmarks.map((l) => ({ ...l, kind: l.type }));
    const auto = (services?.places ?? [])
      .filter((pl) => !landmarks.some((m) => m.name.trim().toLowerCase() === pl.name.trim().toLowerCase()))
      .filter((pl) => !lm.some((m) => distanceMeters({ lat: m.lat, lng: m.lng }, { lat: pl.lat, lng: pl.lng }) < 80))
      .map((pl) => {
        const meters = distanceMeters(here, { lat: pl.lat, lng: pl.lng });
        return { name: pl.name, nameEn: pl.nameEn, kind: pl.kind, meters, walkMinutes: walkMinutes(meters) };
      });
    const merged = [...manual, ...auto].sort((x, y) => x.meters - y.meters);
    res.json({ success: true, data: { hasLocation: true, radiusMeters: RADIUS_M, landmarks: merged, services: out } });
  } catch (err) {
    next(err);
  }
}

export async function listLandmarks(_req: Request, res: Response, next: NextFunction) {
  try {
    const landmarks = await Landmark.find({ isActive: true }).select('name type lat lng');
    res.json({ success: true, data: { landmarks } });
  } catch (err) {
    next(err);
  }
}
