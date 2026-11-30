#!/usr/bin/env python3
"""
transform_jvto_to_ttd_feed.py

Mengonversi file *.product-contract.json pada repositori jvto-ekosistem
(2-product-and-commercial-core/tour-products) menjadi skema JSON resmi
Google Things to Do (Actions Center) Product Feed (travel.ttd.proto.feeds.v1.ProductFeed),
sekaligus menyelaraskan data dengan arsitektur lintas-repo jvto-ekosistem <-> jvto-web:

  - Google Business Profile ID (uint64): 2182713168697300120
  - Paritas Harga Website (displayPrice): Menggunakan harga per orang untuk tier 2 wisatawan
    (DEFAULT_DISPLAY_PAX = 2 dari offers.tiers[]) sesuai aturan di jvto-web/src/lib/pricing/tourPrice.ts
    dan jvto-web/src/lib/tours/toursFeed.ts agar lolos audit paritas harga landing page Google.
  - Sumber Identitas & Rating Tunggal (SSOT): Membaca organization.json
    (https://javavolcano-touroperator.com, +6282244788833, Jl. Khairil Anwar No.102 A Bondowoso)
    serta review-platforms.json (profil "Google Maps", dipakai hanya untuk identitas operator;
    rating produk = rating tour itu sendiri dari schema PDP, lihat load_tour_rating).
  - Sinkronisasi ke Data Website (--sync-website-data): Menyematkan Google Business Profile ID
    2182713168697300120 secara otomatis ke organization.json, review-platforms.json, dan
    *.product-contract.json, serta menulis output feed ke
    5-experience-engine/partner-feed/google-things-to-do.feed-output.json.

Contoh Penggunaan dari Root jvto-ekosistem:
  1. Generate feed Things to Do (selaras dengan displayPrice 2-traveler di jvto-web):
     python3 transform_jvto_to_ttd_feed.py --eko-root .

  2. Generate feed + sinkronkan GBP ID 2182713168697300120 ke file sumber website + ekspor CSV GBP UI:
     python3 transform_jvto_to_ttd_feed.py \
       --eko-root . \
       --gbp-id 2182713168697300120 \
       --option-mode display_price \
       --sync-website-data \
       --export-gbp-csv ./5-experience-engine/partner-feed/gbp_activities_manual_sheet.csv
"""

from __future__ import annotations

import argparse
import csv
import glob
import json
import math
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import parse_qsl, urlencode, urljoin, urlparse, urlunparse


# Google Business Profile ID resmi (19-digit uint64)
DEFAULT_GBP_ID = 2182713168697300120
DEFAULT_SITE_URL = "https://javavolcano-touroperator.com"
DEFAULT_BRAND_NAME = "Java Volcano Tour Operator"
DEFAULT_LEGAL_NAME = "PT Java Volcano Rendezvous"
DEFAULT_PHONE = "+6282244788833"
DEFAULT_LANGUAGE = "en"
DEFAULT_DISPLAY_PAX = 2
DEFAULT_CUTOFF_HOURS = 48  # Sesuai package-credit-rules.json (48 jam sebelum Day 1)


def sanitize_id(raw_id: str, max_len: int = 255) -> str:
    """Membersihkan ID agar hanya memuat karakter alfanumerik, underscore (_), dan hyphen (-)."""
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "-", str(raw_id or "").strip()).strip("-")
    return cleaned[:max_len] or "unknown-id"


def resolve_canonical_product_id(contract: Dict[str, Any]) -> str:
    """
    Menghasilkan ID produk yang unik dan konsisten dengan website.
    Catatan: Pada package-index.json, 2 paket memiliki packageId pendek ("1D1N" dan "2D1N").
    Jika packageId terlalu pendek (< 6 karakter), kombinasikan dengan slug agar unik dan jelas.
    """
    pkg_id = str(
        contract.get("canonical_id")
        or contract.get("channelMetadata", {}).get("internalPackageId")
        or contract.get("packageId")
        or ""
    ).strip()
    slug = str(contract.get("slug") or "").strip()
    if len(pkg_id) <= 5 and slug:
        slug_tail = slug.split("/")[-1]
        return sanitize_id(f"package-{slug_tail}-{pkg_id}")
    return sanitize_id(pkg_id or slug)


def sanitize_text_feature_html(text: str, max_len: int = 2000) -> str:
    """
    Membersihkan teks untuk TextFeature dan deskripsi.
    Google Things to Do hanya mengizinkan tag <br>, <strong>, <em>, <i> dan melarang URL/link.
    """
    if not text:
        return ""
    cleaned = str(text).strip()
    cleaned = re.sub(r"https?://\S+", "", cleaned)
    cleaned = re.sub(r"<(?!/?(?:br|strong|em|i)\b)[^>]+>", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned[:max_len]


def make_localized_text_set(
    text: str, lang: str = DEFAULT_LANGUAGE, max_len: Optional[int] = None
) -> Dict[str, Any]:
    """Membentuk objek LocalizedTextSet sesuai proto travel.ttd.proto.feeds.v1.LocalizedTextSet."""
    val = str(text or "").strip()
    if max_len is not None and len(val) > max_len:
        val = val[: max_len - 1].rstrip() + "…"
    return {
        "localized_texts": [
            {
                "language_code": lang,
                "text": val,
            }
        ]
    }


def resolve_absolute_url(path_or_url: str, base_url: str = DEFAULT_SITE_URL) -> str:
    """
    Mengubah relative path atau slug menjadi URL HTTPS absolut,
    identik dengan fungsi tourImageUrls() di jvto-web/src/lib/tours/tourImages.ts.
    """
    raw = str(path_or_url or "").strip()
    if not raw:
        return base_url.rstrip("/")
    if raw.startswith("http://") or raw.startswith("https://"):
        return raw
    base = base_url.rstrip("/") + "/"
    return urljoin(base, raw.lstrip("/"))


def append_utm_params(url: str, gbp_id: int, option_id: str, include_utm: bool = True) -> str:
    """Menambahkan parameter pelacakan UTM pada landing page URL jika diaktifkan."""
    if not include_utm:
        return url
    parsed = urlparse(url)
    query_params = dict(parse_qsl(parsed.query))
    query_params.setdefault("utm_source", "google")
    query_params.setdefault("utm_medium", "things_to_do")
    query_params.setdefault("utm_campaign", "gbp_obm")
    query_params.setdefault("utm_content", option_id)
    query_params.setdefault("gbp_id", str(gbp_id))
    new_query = urlencode(query_params)
    return urlunparse(parsed._replace(query=new_query))


def to_google_money(amount: float | int, currency_code: str = "IDR") -> Dict[str, Any]:
    """Mengonversi angka harga menjadi format google.type.Money."""
    numeric = float(amount or 0)
    units = int(math.floor(numeric))
    nanos = int(round((numeric - units) * 1_000_000_000))
    money: Dict[str, Any] = {
        "currency_code": str(currency_code or "IDR").upper(),
        "units": units,
    }
    if nanos > 0:
        money["nanos"] = nanos
    return money


def get_price_for_pax(pax: int, tiers: List[Dict[str, Any]]) -> Optional[int]:
    """
    Port 1:1 dari getPriceForPax() pada jvto-web/src/lib/pricing/tourPrice.ts:
    Mencari tier di offers.tiers[] yang mencakup jumlah pax (paxMax == 0 berarti tak terbatas).
    """
    if not isinstance(tiers, list) or not tiers:
        return None
    for t in tiers:
        if not isinstance(t, dict):
            continue
        pax_min = int(t.get("paxMin") or 0)
        pax_max = int(t.get("paxMax") or 0)
        price = t.get("pricePerPerson")
        if price is None:
            continue
        min_ok = pax >= pax_min
        max_ok = True if pax_max == 0 else pax <= pax_max
        if min_ok and max_ok:
            return int(price)
    return None


def get_display_price(contract: Dict[str, Any]) -> int:
    """
    Port 1:1 dari displayPrice() pada jvto-web/src/lib/pricing/tourPrice.ts:
    Mengambil harga per orang untuk DEFAULT_DISPLAY_PAX (2 wisatawan) yang ditampilkan
    pada hero halaman tur, sticky bar, kartu katalog, meta description, dan /api/tours-feed.
    """
    offers = contract.get("offers") or {}
    tiers = offers.get("tiers") or []
    two_pax_price = get_price_for_pax(DEFAULT_DISPLAY_PAX, tiers)
    if two_pax_price is not None and two_pax_price > 0:
        return two_pax_price

    pricing = contract.get("pricing") or {}
    agg = offers.get("aggregateOffer") or {}
    return int(
        pricing.get("low_price")
        or agg.get("lowPrice")
        or contract.get("startFrom")
        or 0
    )


def format_tier_label(tier: Dict[str, Any], idx: int) -> str:
    """Membentuk label yang rapi untuk setiap tier di offers.tiers[]."""
    if tier.get("label"):
        return str(tier["label"]).strip()
    pax_min = int(tier.get("paxMin") or 0)
    pax_max = int(tier.get("paxMax") or 0)
    if pax_min > 0 and pax_max == 0:
        return f"{pax_min}+ Travelers (Group Rate per Person)"
    if pax_min > 0 and pax_min == pax_max:
        suffix = "Traveler (Solo Private)" if pax_min == 1 else "Travelers (per Person)"
        return f"{pax_min} {suffix}"
    if pax_min > 0 and pax_max > pax_min:
        return f"{pax_min}–{pax_max} Travelers (per Person)"
    return f"Tier {idx + 1}"


def extract_media_list(contract: Dict[str, Any], base_url: str) -> List[Dict[str, Any]]:
    """
    Port dari tourImageUrls() di jvto-web/src/lib/tours/tourImages.ts ditambah foto lokasi itinerary:
    imageUrl pertama, diikuti gallery[], tanpa duplikat, diubah menjadi URL absolut.
    """
    urls: List[str] = []

    def add_candidate(candidate: Any) -> None:
        if not candidate:
            return
        if isinstance(candidate, str) and candidate.strip():
            u = resolve_absolute_url(candidate.strip(), base_url)
            if u not in urls:
                urls.append(u)
        elif isinstance(candidate, dict):
            raw_u = candidate.get("url") or candidate.get("src") or candidate.get("imageUrl")
            if raw_u:
                u = resolve_absolute_url(str(raw_u).strip(), base_url)
                if u not in urls:
                    urls.append(u)

    add_candidate(contract.get("imageUrl"))
    for item in contract.get("gallery") or []:
        add_candidate(item)

    for day in contract.get("itineraryDays") or []:
        if not isinstance(day, dict):
            continue
        for act in day.get("activities") or []:
            if isinstance(act, dict):
                add_candidate(act.get("locationImage"))

    return [{"url": u, "type": "MEDIA_TYPE_PHOTO"} for u in urls[:30]]


def extract_product_features(
    contract: Dict[str, Any], lang: str = DEFAULT_LANGUAGE
) -> List[Dict[str, Any]]:
    """
    Memetakan keyExperiences, marketing.uniqueSellingPoints, inclusions, exclusions,
    dan travelerRequirements dari *.product-contract.json ke repeated TextFeature.
    """
    features: List[Dict[str, Any]] = []

    def add_feature_text(raw_text: str, feature_type: str) -> None:
        cleaned = sanitize_text_feature_html(raw_text, max_len=1000)
        if cleaned and len(features) < 100:
            features.append(
                {
                    "type": feature_type,
                    "value": make_localized_text_set(cleaned, lang=lang),
                }
            )

    # 1. Highlights: gabungkan keyExperiences ({name, highlight}), highlightsBullets, dan uniqueSellingPoints
    for exp in contract.get("keyExperiences") or []:
        if isinstance(exp, dict):
            name = str(exp.get("name") or "").strip()
            hl = str(exp.get("highlight") or "").strip()
            if name and hl:
                add_feature_text(f"{name}: {hl}", "TEXT_FEATURE_HIGHLIGHT")
            elif hl or name:
                add_feature_text(hl or name, "TEXT_FEATURE_HIGHLIGHT")
        elif isinstance(exp, str):
            add_feature_text(exp, "TEXT_FEATURE_HIGHLIGHT")

    marketing = contract.get("marketing") or {}
    for bullet in marketing.get("highlightsBullets") or []:
        if isinstance(bullet, str):
            add_feature_text(bullet, "TEXT_FEATURE_HIGHLIGHT")
    for usp in marketing.get("uniqueSellingPoints") or []:
        if isinstance(usp, str):
            add_feature_text(usp, "TEXT_FEATURE_HIGHLIGHT")

    # 2. Inclusions
    for inc in contract.get("inclusions") or []:
        if isinstance(inc, str):
            add_feature_text(inc, "TEXT_FEATURE_INCLUSION")

    # 3. Exclusions
    for exc in contract.get("exclusions") or []:
        if isinstance(exc, str):
            add_feature_text(exc, "TEXT_FEATURE_EXCLUSION")

    # 4. Must Know: travelerRequirements & health_requirements
    for req in contract.get("travelerRequirements") or []:
        if isinstance(req, str):
            add_feature_text(req, "TEXT_FEATURE_MUST_KNOW")

    health_req = contract.get("health_requirements") or {}
    if health_req.get("includes_ijen") and health_req.get("requirement_summary"):
        add_feature_text(
            str(health_req["requirement_summary"]),
            "TEXT_FEATURE_SAFETY_INFORMATION",
        )

    return features


_ROUTE_KEYS = ("ijen", "bromo", "tumpak", "madakaripura", "papuma", "malang", "safari")


def order_route_by_itinerary(contract: Dict[str, Any]) -> List[str]:
    """contract.route in the order the itinerary actually visits each stop (first activity whose name
    names it); contract.route itself is not in visit order (adversarial review 2026-11-30)."""
    route = contract.get("route") or []
    if not isinstance(route, list):
        return [str(route)] if route else []
    names: List[str] = []
    for day in contract.get("itineraryDays") or []:
        for act in (day or {}).get("activities") or []:
            names.append(str((act or {}).get("name") or (act or {}).get("title") or "").lower())

    def first_seen(stop: str) -> int:
        s = str(stop).lower()
        keys = [k for k in _ROUTE_KEYS if k in s]
        for i, n in enumerate(names):
            if any(k in n for k in keys):
                return i
        return len(names) + route.index(stop)

    return sorted(route, key=first_seen)


def extract_related_locations(contract: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Mengekstrak lokasi destinasi dari itineraryDays[].activities[] (baik googlePlaceId
    maupun koordinat locationGeo {lat, lng}) dan menentukan relation_type.
    Hanya memetakan aktivitas bertipe TouristAttractionVisit atau lokasi destinasi utama.
    """
    inclusions_text = " ".join(str(x).lower() for x in (contract.get("inclusions") or []))
    has_entrance_ticket = any(
        kw in inclusions_text
        for kw in ("entrance fee", "entrance ticket", "admission", "permits")
    )
    default_relation = (
        "RELATION_TYPE_ADMISSION_TICKET"
        if has_entrance_ticket
        else "RELATION_TYPE_RELATED_NO_ADMISSION"
    )

    seen_keys: set[str] = set()
    related_locations: List[Dict[str, Any]] = []

    for day in contract.get("itineraryDays") or []:
        if not isinstance(day, dict):
            continue
        for act in day.get("activities") or []:
            if not isinstance(act, dict):
                continue
            act_type = str(act.get("type") or "")
            act_name = str(act.get("name") or "").lower()
            # Hindari menandai hotel check-in atau makan malam sebagai POI terkait
            if act_type == "CheckInAction" or any(
                skip in act_name
                for skip in ("check-in", "breakfast", "lunch", "dinner", "health screening")
            ):
                continue

            place_id = str(act.get("googlePlaceId") or "").strip()
            if place_id and place_id not in seen_keys:
                seen_keys.add(place_id)
                related_locations.append(
                    {
                        "location": {"place_id": place_id},
                        "relation_type": default_relation,
                    }
                )
                continue

            geo = act.get("locationGeo") or {}
            lat = geo.get("latitude") if "latitude" in geo else geo.get("lat")
            lng = geo.get("longitude") if "longitude" in geo else geo.get("lng")
            if lat is not None and lng is not None:
                geo_key = f"{round(float(lat), 4)},{round(float(lng), 4)}"
                if geo_key not in seen_keys:
                    seen_keys.add(geo_key)
                    related_locations.append(
                        {
                            "location": {
                                "lat_lng": {
                                    "latitude": float(lat),
                                    "longitude": float(lng),
                                }
                            },
                            "relation_type": default_relation,
                        }
                    )

    return related_locations[:100]


def build_operator_block(
    contract: Dict[str, Any],
    org_data: Dict[str, Any],
    gbp_id: int,
    operator_location_mode: str = "business_profile_id",
    override_gbp_name: Optional[str] = None,
    override_phone: Optional[str] = None,
    override_place_id: Optional[str] = None,
    lang: str = DEFAULT_LANGUAGE,
) -> Dict[str, Any]:
    """
    Membangun objek product.operator menggunakan data kanonis dari
    1-knowledge-and-evidence-core/organization-identity/organization.json
    dan menyematkan Google Business Profile ID 2182713168697300120.
    """
    provider = contract.get("provider") or {}
    official = provider.get("official") or {}

    gbp_name = (
        override_gbp_name
        or org_data.get("brandName")
        or provider.get("brand")
        or DEFAULT_BRAND_NAME
    )
    phone = (
        override_phone
        or org_data.get("telephone")
        or official.get("whatsapp")
        or official.get("phone")
        or DEFAULT_PHONE
    )
    website = (
        org_data.get("websiteUrl")
        or official.get("website")
        or DEFAULT_SITE_URL
    )

    if operator_location_mode == "place_id" and override_place_id:
        location_entry: Dict[str, Any] = {"place_id": override_place_id}
    elif operator_location_mode == "place_info":
        addr = org_data.get("address") or {}
        location_entry = {
            "place_info": {
                "name": str(gbp_name),
                "phone_number": str(phone),
                "website_url": str(website),
                "structured_address": {
                    "street_address": str(addr.get("streetAddress") or "Jl. Khairil Anwar No.102 A"),
                    "locality": str(addr.get("addressLocality") or "Bondowoso"),
                    "administrative_area": str(addr.get("addressRegion") or "Jawa Timur"),
                    "postal_code": str(addr.get("postalCode") or "68214"),
                    "country_code": str(addr.get("addressCountry") or "ID"),
                },
            }
        }
    else:
        # Default: uint64 business_profile_id = 2182713168697300120
        location_entry = {"business_profile_id": int(gbp_id)}

    return {
        "google_business_profile_name": make_localized_text_set(str(gbp_name), lang=lang),
        "phone_number": str(phone),
        "locations": [location_entry],
    }


def extract_languages(contract: Dict[str, Any], default_lang: str = DEFAULT_LANGUAGE) -> List[Dict[str, str]]:
    """Mengekstrak daftar bahasa dari channelMetadata.languageOffered."""
    chan_meta = contract.get("channelMetadata") or {}
    langs = chan_meta.get("languageOffered") or [default_lang]
    if not isinstance(langs, list) or not langs:
        langs = [default_lang]
    return [{"language_code": str(code).strip().lower()} for code in langs if code]


def build_options(
    contract: Dict[str, Any],
    product_id: str,
    product_title: str,
    base_url: str,
    gbp_id: int,
    option_mode: str = "display_price",
    cutoff_hours: int = DEFAULT_CUTOFF_HOURS,
    include_utm: bool = True,
    lang: str = DEFAULT_LANGUAGE,
) -> List[Dict[str, Any]]:
    """
    Membangun daftar Option untuk satu Product:
      - 'display_price' (DEFAULT): Menggunakan harga 2 wisatawan (displayPrice) yang sama persis
        dengan harga yang dirender di halaman website jvto-web dan /api/tours-feed.
      - 'tiers': Memecah seluruh offers.tiers[] menjadi beberapa Option, dengan tier 2 wisatawan
        ditandai sebagai base_ticket: True.
      - 'low_price': Menggunakan aggregateOffer.lowPrice / pricing.low_price (tier 11+ pax).
    """
    offers = contract.get("offers") or {}
    pricing = contract.get("pricing") or {}
    currency = str(
        offers.get("currency") or pricing.get("currency") or contract.get("currency") or "IDR"
    ).upper()
    tiers: List[Dict[str, Any]] = offers.get("tiers") or pricing.get("tiers") or []

    display_price_val = get_display_price(contract)
    low_price_val = int(
        pricing.get("low_price")
        or (offers.get("aggregateOffer") or {}).get("lowPrice")
        or display_price_val
    )

    slug = str(contract.get("slug") or "").strip()
    raw_landing_url = resolve_absolute_url(slug, base_url)
    origin_city = str(contract.get("originCity") or "").strip().lower()
    hub_path = (
        "/tours/from-bali"
        if origin_city == "bali"
        else "/tours/from-surabaya"
        if origin_city == "surabaya"
        else "/tours"
    )
    list_view_url = resolve_absolute_url(hub_path, base_url)

    duration_days = (contract.get("duration") or {}).get("days") or len(
        contract.get("itineraryDays") or []
    )
    duration_sec = int(duration_days * 86400) if duration_days and duration_days > 0 else None
    related_locations = extract_related_locations(contract)
    languages = extract_languages(contract, default_lang=lang)

    # No cancellation_policy in the feed (adversarial review 2026-11-30): JVTO's policy
    # (policies/booking-payment-cancellation.source.json) converts a payment cancelled 48 h+ ahead into
    # Lifetime Package Credit, never cash. Google reads refund_conditions.refund_percent as a cash refund,
    # so any value here would misstate the policy. The landing page carries the real terms.
    cancellation_policy = None

    route_list = order_route_by_itinerary(contract)
    route_str = (
        " -> ".join(str(r) for r in route_list)
        if isinstance(route_list, list)
        else str(route_list or "")
    )

    options: List[Dict[str, Any]] = []

    if option_mode == "tiers" and tiers:
        # Urutkan agar tier 2 wisatawan tampil pertama sebagai base_ticket
        sorted_tiers = sorted(
            tiers,
            key=lambda t: (
                0
                if (
                    int(t.get("paxMin") or 0) <= DEFAULT_DISPLAY_PAX
                    and (int(t.get("paxMax") or 0) == 0 or int(t.get("paxMax") or 0) >= DEFAULT_DISPLAY_PAX)
                )
                else 1,
                int(t.get("paxMin") or 0),
            ),
        )
        for idx, tier in enumerate(sorted_tiers):
            if not isinstance(tier, dict):
                continue
            tier_sku = sanitize_id(str(tier.get("sku") or f"{product_id}-tier-{idx + 1}"))
            pax_label = format_tier_label(tier, idx)
            tier_price = int(tier.get("pricePerPerson") or display_price_val)
            opt_title = f"{product_title} — {pax_label}"
            opt_landing = append_utm_params(raw_landing_url, gbp_id, tier_sku, include_utm)

            opt_obj: Dict[str, Any] = {
                "id": tier_sku,
                "title": make_localized_text_set(opt_title, lang=lang, max_len=150),
                "landing_page": {"url": opt_landing},
                "landing_page_list_view": {"url": list_view_url},
                "base_ticket": idx == 0,
                "price_options": [
                    {
                        "id": sanitize_id(f"{tier_sku}-price"),
                        "title": make_localized_text_set(f"Adult — {pax_label}", lang=lang),
                        "amount": to_google_money(tier_price, currency),
                    }
                ],
                "languages": languages,
                "option_categories": [{"label": "guided-tours"}],
            }
            if route_str:
                opt_obj["description"] = make_localized_text_set(
                    f"Private Tour ({pax_label}). Route: {route_str}.",
                    lang=lang,
                    max_len=10000,
                )
            if duration_sec:
                opt_obj["duration_sec"] = duration_sec
            if cancellation_policy:
                opt_obj["cancellation_policy"] = cancellation_policy
            if related_locations:
                opt_obj["related_locations"] = related_locations

            options.append(opt_obj)

    if not options:
        selected_price = low_price_val if option_mode == "low_price" else display_price_val
        price_label = (
            "Adult (Group 11+ Starting Rate)"
            if option_mode == "low_price"
            else "Adult / person (2 travelers)"
        )
        opt_id = sanitize_id(f"{product_id}-2pax-standard" if option_mode != "low_price" else f"{product_id}-low")
        opt_landing = append_utm_params(raw_landing_url, gbp_id, opt_id, include_utm)

        opt_obj = {
            "id": opt_id,
            "title": make_localized_text_set(product_title, lang=lang, max_len=150),
            "landing_page": {"url": opt_landing},
            "landing_page_list_view": {"url": list_view_url},
            "base_ticket": True,
            "price_options": [
                {
                    "id": sanitize_id(f"{opt_id}-price"),
                    "title": make_localized_text_set(price_label, lang=lang),
                    "amount": to_google_money(selected_price, currency),
                }
            ],
            "languages": languages,
            "option_categories": [{"label": "guided-tours"}],
        }
        if route_str:
            opt_obj["description"] = make_localized_text_set(
                f"100% Private Volcano Tour ({price_label}). Route: {route_str}.",
                lang=lang,
                max_len=10000,
            )
        if duration_sec:
            opt_obj["duration_sec"] = duration_sec
        if cancellation_policy:
            opt_obj["cancellation_policy"] = cancellation_policy
        if related_locations:
            opt_obj["related_locations"] = related_locations

        options.append(opt_obj)

    return options


def convert_contract_to_ttd_product(
    contract: Dict[str, Any],
    org_data: Dict[str, Any],
    google_rating: Optional[Dict[str, Any]],
    gbp_id: int = DEFAULT_GBP_ID,
    tour_rating: Optional[Dict[str, Any]] = None,
    option_mode: str = "display_price",
    operator_location_mode: str = "business_profile_id",
    base_url_override: Optional[str] = None,
    gbp_name_override: Optional[str] = None,
    phone_override: Optional[str] = None,
    place_id_override: Optional[str] = None,
    cutoff_hours: int = DEFAULT_CUTOFF_HOURS,
    include_utm: bool = True,
    lang: str = DEFAULT_LANGUAGE,
) -> Dict[str, Any]:
    """
    Mengonversi satu objek *.product-contract.json menjadi satu objek Product
    Google Things to Do yang selaras dengan halaman PDP di jvto-web.
    """
    product_id = resolve_canonical_product_id(contract)
    title_str = str(contract.get("name") or contract.get("shortLabel") or product_id).strip()

    # Sesuai toursFeed.ts di jvto-web: utamakan answerFirst diikuti description
    answer_first = str(contract.get("answerFirst") or "").strip()
    desc_body = str(contract.get("description") or "").strip()
    combined_desc = f"{answer_first} {desc_body}".strip() if answer_first and desc_body not in answer_first else (answer_first or desc_body or title_str)
    full_description = sanitize_text_feature_html(combined_desc, max_len=16000)

    base_url = (
        base_url_override
        or org_data.get("websiteUrl")
        or (contract.get("provider") or {}).get("official", {}).get("website")
        or DEFAULT_SITE_URL
    ).rstrip("/")

    brand_name = str(
        gbp_name_override
        or org_data.get("brandName")
        or DEFAULT_BRAND_NAME
    ).strip()[:100]

    chan_avail = contract.get("channel_availability") or {}
    chan_meta = contract.get("channelMetadata") or {}
    is_freesale = bool(
        chan_avail.get("is_freesale", True) and chan_meta.get("isFreesale", True)
    )
    confirmation_type = (
        "CONFIRMATION_TYPE_INSTANT" if is_freesale else "CONFIRMATION_TYPE_SHARED"
    )

    product_obj: Dict[str, Any] = {
        "id": product_id,
        "title": make_localized_text_set(title_str, lang=lang, max_len=150),
        "description": make_localized_text_set(full_description, lang=lang, max_len=16000),
        "brand_name": make_localized_text_set(brand_name, lang=lang, max_len=100),
        "inventory_types": ["INVENTORY_TYPE_OPERATOR_DIRECT"],
        "confirmation_type": confirmation_type,
        "fulfillment_type": {
            "mobile": True,
            "print_at_home": True,
        },
        "operator": build_operator_block(
            contract=contract,
            org_data=org_data,
            gbp_id=gbp_id,
            operator_location_mode=operator_location_mode,
            override_gbp_name=gbp_name_override,
            override_phone=phone_override,
            override_place_id=place_id_override,
            lang=lang,
        ),
    }

    product_features = extract_product_features(contract, lang=lang)
    if product_features:
        product_obj["product_features"] = product_features

    # Rating: hanya dari ulasan tour itu sendiri. Sumbernya node #tour di schema PDP
    # (load_tour_rating), yang dibangun build-review-nodes.mjs buildAggregateRating dari
    # reviews.json; kontrak tidak lagi menyimpan aggregateRating sejak derive-tour-pdp-fields
    # membuang placeholder {0,0} (dikoreksi 2026-11-30: sebelumnya 0 dari 17 produk ber-rating).
    # Tidak ada fallback ke rating Google Maps organisasi (keputusan org-rating-removed).
    contract_rating = tour_rating or {}
    r_val = float(contract_rating.get("ratingValue") or 0)
    r_cnt = int(contract_rating.get("reviewCount") or 0)

    if r_cnt > 0 and 1.0 <= r_val <= 5.0:
        product_obj["rating"] = {
            "average_value": round(r_val, 2),
            "rating_count": r_cnt,
        }

    media_list = extract_media_list(contract, base_url=base_url)
    if media_list:
        product_obj["related_media"] = media_list
        product_obj["keep_related_media_order"] = True

    product_obj["options"] = build_options(
        contract=contract,
        product_id=product_id,
        product_title=title_str,
        base_url=base_url,
        gbp_id=gbp_id,
        option_mode=option_mode,
        cutoff_hours=cutoff_hours,
        include_utm=include_utm,
        lang=lang,
    )

    return product_obj


def load_tour_rating(eko_root: Path, slug: str) -> Optional[Dict[str, Any]]:
    """aggregateRating node #tour dari schema PDP yang dirender (satu sumber dengan halaman tur)."""
    if not slug:
        return None
    fp = eko_root / "5-experience-engine" / "json-ld" / "pages" / (slug.strip("/").replace("/", "__") + ".schema-output.json")
    if not fp.exists():
        return None
    with fp.open("r", encoding="utf-8") as f:
        doc = json.load(f)
    graph = ((doc.get("json_ld") or {}).get("@graph")) or []
    for node in graph:
        if str(node.get("@id") or "").endswith("#tour") and isinstance(node.get("aggregateRating"), dict):
            return node["aggregateRating"]
    return None


def load_ekosistem_context(
    eko_root: Path, input_dir_override: Optional[Path] = None
) -> Tuple[
    List[Tuple[Path, Dict[str, Any]]],
    Dict[str, Any],
    Optional[Dict[str, Any]],
    set[str],
]:
    """
    Memuat seluruh konteks dari jvto-ekosistem:
      1. Daftar file *.product-contract.json
      2. organization.json
      3. review-platforms.json (entri Google Maps)
      4. Daftar slug yang dikecualikan di package-index.json (excludedFromMainPublicSnapshot)
    """
    products_dir = input_dir_override or (
        eko_root / "2-product-and-commercial-core" / "tour-products"
    )
    org_path = (
        eko_root
        / "1-knowledge-and-evidence-core"
        / "organization-identity"
        / "organization.json"
    )
    review_platforms_path = (
        eko_root
        / "1-knowledge-and-evidence-core"
        / "credentials-and-public-evidence"
        / "review-platforms.json"
    )
    index_path = products_dir / "package-index.json"

    org_data: Dict[str, Any] = {}
    if org_path.is_file():
        with org_path.open("r", encoding="utf-8") as f:
            org_data = json.load(f)

    google_rating: Optional[Dict[str, Any]] = None
    if review_platforms_path.is_file():
        with review_platforms_path.open("r", encoding="utf-8") as f:
            rp_data = json.load(f)
            for prof in rp_data.get("profiles") or []:
                if isinstance(prof, dict) and prof.get("platform") == "Google Maps":
                    google_rating = prof
                    break

    excluded_slugs: set[str] = set()
    if index_path.is_file():
        with index_path.open("r", encoding="utf-8") as f:
            idx_data = json.load(f)
            if isinstance(idx_data, dict):
                for exc in idx_data.get("excludedFromMainPublicSnapshot") or []:
                    if isinstance(exc, dict) and exc.get("slug"):
                        excluded_slugs.add(str(exc["slug"]))

    pattern = str(products_dir / "*.product-contract.json")
    files = sorted(Path(p) for p in glob.glob(pattern))
    contracts_with_paths: List[Tuple[Path, Dict[str, Any]]] = []
    for fp in files:
        with fp.open("r", encoding="utf-8") as f:
            contracts_with_paths.append((fp, json.load(f)))

    return contracts_with_paths, org_data, google_rating, excluded_slugs


def sync_gbp_id_to_website_sources(
    eko_root: Path,
    contracts_with_paths: List[Tuple[Path, Dict[str, Any]]],
    gbp_id: int,
) -> List[Path]:
    """
    Menyinkronkan Google Business Profile ID (2182713168697300120) ke dalam sumber data
    website di jvto-ekosistem tanpa melanggar aturan schema test:
      1. 1-knowledge-and-evidence-core/organization-identity/organization.json -> identifiers[]
      2. 1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json -> profiles[Google Maps].businessProfileId
      3. 2-product-and-commercial-core/tour-products/*.product-contract.json -> provider.official.googleBusinessProfileId & channelMetadata.externalPackageIds.googleThingsToDo
    """
    gbp_id_str = str(gbp_id)
    modified_files: List[Path] = []

    # 1. Update organization.json
    org_path = (
        eko_root
        / "1-knowledge-and-evidence-core"
        / "organization-identity"
        / "organization.json"
    )
    if org_path.is_file():
        with org_path.open("r", encoding="utf-8") as f:
            org_doc = json.load(f)
        identifiers = org_doc.setdefault("identifiers", [])
        existing_gbp = next(
            (item for item in identifiers if isinstance(item, dict) and item.get("type") == "GBP"),
            None,
        )
        if existing_gbp is None:
            identifiers.append(
                {
                    "type": "GBP",
                    "value": gbp_id_str,
                    "description": "Google Business Profile ID for Java Volcano Tour Operator (used by Google Things to Do Operator Booking Module).",
                }
            )
            with org_path.open("w", encoding="utf-8") as f:
                json.dump(org_doc, f, indent=2, ensure_ascii=False)
                f.write("\n")
            modified_files.append(org_path)
        elif existing_gbp.get("value") != gbp_id_str:
            existing_gbp["value"] = gbp_id_str
            with org_path.open("w", encoding="utf-8") as f:
                json.dump(org_doc, f, indent=2, ensure_ascii=False)
                f.write("\n")
            modified_files.append(org_path)

    # 2. Update review-platforms.json
    rp_path = (
        eko_root
        / "1-knowledge-and-evidence-core"
        / "credentials-and-public-evidence"
        / "review-platforms.json"
    )
    if rp_path.is_file():
        with rp_path.open("r", encoding="utf-8") as f:
            rp_doc = json.load(f)
        changed_rp = False
        for prof in rp_doc.get("profiles") or []:
            if isinstance(prof, dict) and prof.get("platform") == "Google Maps":
                if prof.get("businessProfileId") != gbp_id_str:
                    prof["businessProfileId"] = gbp_id_str
                    changed_rp = True
        if changed_rp:
            with rp_path.open("w", encoding="utf-8") as f:
                json.dump(rp_doc, f, indent=2, ensure_ascii=False)
                f.write("\n")
            modified_files.append(rp_path)

    # 3. Update setiap *.product-contract.json
    for fp, contract in contracts_with_paths:
        changed_contract = False
        provider = contract.setdefault("provider", {})
        official = provider.setdefault("official", {})
        if official.get("googleBusinessProfileId") != gbp_id_str:
            official["googleBusinessProfileId"] = gbp_id_str
            changed_contract = True

        chan_meta = contract.get("channelMetadata")
        if isinstance(chan_meta, dict):
            ext_ids = chan_meta.setdefault("externalPackageIds", {})
            canonical_ttd_id = resolve_canonical_product_id(contract)
            if ext_ids.get("googleThingsToDo") != canonical_ttd_id:
                ext_ids["googleThingsToDo"] = canonical_ttd_id
                changed_contract = True

        if changed_contract:
            with fp.open("w", encoding="utf-8") as f:
                json.dump(contract, f, indent=2, ensure_ascii=False)
                f.write("\n")
            modified_files.append(fp)

    return modified_files


def export_gbp_manual_csv(
    contracts: List[Dict[str, Any]],
    csv_path: Path,
    gbp_id: int,
    base_url: str = DEFAULT_SITE_URL,
    cutoff_hours: int = DEFAULT_CUTOFF_HOURS,
    include_utm: bool = True,
) -> None:
    """
    Mengekspor ringkasan paket tur ke CSV siap salin untuk UI Google Business Profile -> Activities,
    menggunakan displayPrice (tier 2 wisatawan) agar selaras dengan harga halaman website.
    """
    fieldnames = [
        "package_id",
        "slug",
        "activity_name",
        "booking_url",
        "display_price_2pax_idr",
        "low_price_11plus_idr",
        "currency",
        "activity_description",
        "duration_days",
        "activity_language",
        "free_reschedule_or_credit_48h",
        "photo_url",
        "google_business_profile_id",
    ]
    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for c in contracts:
            prod_id = resolve_canonical_product_id(c)
            slug = str(c.get("slug") or "")
            booking_url = append_utm_params(
                resolve_absolute_url(slug, base_url), gbp_id, prod_id, include_utm
            )
            display_price_val = get_display_price(c)
            low_price_val = int(
                (c.get("pricing") or {}).get("low_price")
                or ((c.get("offers") or {}).get("aggregateOffer") or {}).get("lowPrice")
                or display_price_val
            )
            currency = str(
                (c.get("offers") or {}).get("currency")
                or (c.get("pricing") or {}).get("currency")
                or "IDR"
            ).upper()
            days = (c.get("duration") or {}).get("days") or len(c.get("itineraryDays") or [])
            media = extract_media_list(c, base_url)
            first_photo = media[0]["url"] if media else ""

            writer.writerow(
                {
                    "package_id": prod_id,
                    "slug": slug,
                    "activity_name": str(c.get("name") or "").strip(),
                    "booking_url": booking_url,
                    "display_price_2pax_idr": display_price_val,
                    "low_price_11plus_idr": low_price_val,
                    "currency": currency,
                    "activity_description": str(
                        c.get("answerFirst") or c.get("seoDescription") or c.get("description") or ""
                    ).strip(),
                    "duration_days": days,
                    "activity_language": "English",
                    "free_reschedule_or_credit_48h": "Yes" if cutoff_hours > 0 else "No",
                    "photo_url": first_photo,
                    "google_business_profile_id": str(gbp_id),
                }
            )


def parse_args(argv: Optional[List[str]] = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Konversi *.product-contract.json di jvto-ekosistem menjadi Google Things to Do "
            "Product Feed JSON (Google Business Profile ID: 2182713168697300120) yang "
            "terintegrasi dengan aturan displayPrice (2-traveler tier) di jvto-web."
        )
    )
    parser.add_argument(
        "--eko-root",
        type=Path,
        default=Path("."),
        help="Path ke root repositori jvto-ekosistem (default: direktori saat ini '.')",
    )
    parser.add_argument(
        "--input-dir",
        type=Path,
        default=None,
        help="Opsional: override path direktori *.product-contract.json",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        help=(
            "Path file JSON output (default: "
            "<eko-root>/5-experience-engine/partner-feed/google-things-to-do.feed-output.json)"
        ),
    )
    parser.add_argument(
        "--gbp-id",
        "--account-id",
        dest="gbp_id",
        type=int,
        default=int(os.environ.get("GBP_BUSINESS_PROFILE_ID", DEFAULT_GBP_ID)),
        help=f"Google Business Profile ID uint64 (default: {DEFAULT_GBP_ID})",
    )
    parser.add_argument(
        "--option-mode",
        choices=["display_price", "tiers", "low_price"],
        default="display_price",
        help=(
            "'display_price' (default): 1 opsi utama dengan harga 2 wisatawan sesuai tampilan website jvto-web; "
            "'tiers': pecah ketujuh offers.tiers[] menjadi beberapa Option; "
            "'low_price': gunakan harga grup 11+ pax."
        ),
    )
    parser.add_argument(
        "--operator-location-mode",
        choices=["business_profile_id", "place_info", "place_id"],
        default="business_profile_id",
        help="Mode pencocokan lokasi di product.operator.locations[] (default: business_profile_id)",
    )
    parser.add_argument(
        "--only-main-16",
        action="store_true",
        help=(
            "Jika diaktifkan, mengecualikan paket di package-index.json -> excludedFromMainPublicSnapshot "
            "(menghasilkan 16 paket, bukan 17 kontrak aktif)."
        ),
    )
    parser.add_argument(
        "--no-utm",
        action="store_true",
        help="Jangan tambahkan query parameter UTM pada landing_page.url (gunakan URL kanonis murni).",
    )
    parser.add_argument(
        "--sync-website-data",
        action="store_true",
        help=(
            "Sinkronkan juga GBP ID 2182713168697300120 ke organization.json, "
            "review-platforms.json, dan ke-17 file *.product-contract.json."
        ),
    )
    parser.add_argument(
        "--cutoff-hours",
        type=int,
        default=DEFAULT_CUTOFF_HOURS,
        help=f"Batas waktu pembatalan/reschedule sebelum Day 1 dalam jam (default: {DEFAULT_CUTOFF_HOURS})",
    )
    parser.add_argument(
        "--export-gbp-csv",
        type=Path,
        default=None,
        help="Opsional: ekspor juga lembar kerja CSV untuk pengisian manual di UI GBP Activities",
    )
    return parser.parse_args(argv)


def main(argv: Optional[List[str]] = None) -> int:
    args = parse_args(argv)
    eko_root = args.eko_root.resolve()

    contracts_with_paths, org_data, google_rating, excluded_slugs = load_ekosistem_context(
        eko_root=eko_root, input_dir_override=args.input_dir
    )
    if not contracts_with_paths:
        target_dir = args.input_dir or (eko_root / "2-product-and-commercial-core" / "tour-products")
        print(
            f"[ERROR] Tidak ditemukan file *.product-contract.json di: {target_dir}",
            file=sys.stderr,
        )
        return 1

    if args.sync_website_data:
        modified = sync_gbp_id_to_website_sources(
            eko_root=eko_root,
            contracts_with_paths=contracts_with_paths,
            gbp_id=args.gbp_id,
        )
        print(
            f"[SYNC] Menyinkronkan Google Business Profile ID {args.gbp_id} "
            f"ke {len(modified)} file sumber di jvto-ekosistem."
        )

    active_contracts: List[Dict[str, Any]] = []
    for _, contract in contracts_with_paths:
        status = str(contract.get("status") or "active")
        chan_status = str((contract.get("channel_availability") or {}).get("status") or "active")
        if status not in ("active", "active_public_main", "published") or chan_status != "active":
            continue
        slug = str(contract.get("slug") or "")
        if args.only_main_16 and slug in excluded_slugs:
            continue
        active_contracts.append(contract)

    products: List[Dict[str, Any]] = []
    for contract in active_contracts:
        prod = convert_contract_to_ttd_product(
            contract=contract,
            org_data=org_data,
            google_rating=google_rating,
            tour_rating=load_tour_rating(eko_root, str(contract.get("slug") or "")),
            gbp_id=args.gbp_id,
            option_mode=args.option_mode,
            operator_location_mode=args.operator_location_mode,
            cutoff_hours=args.cutoff_hours,
            include_utm=not args.no_utm,
        )
        products.append(prod)

    feed = {
        "feed_metadata": {
            "shard_id": 0,
            "total_shards_count": 1,
            "nonce": int(time.time()),
            "processing_instruction": "PROCESS_AS_SNAPSHOT",
            "max_removal_share": 1.0,
        },
        "products": products,
    }

    output_path = args.output or (
        eko_root
        / "5-experience-engine"
        / "partner-feed"
        / "google-things-to-do.feed-output.json"
    )
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8") as out_f:
        json.dump(feed, out_f, indent=2, ensure_ascii=False)
        out_f.write("\n")

    print(
        f"[OK] Berhasil mengonversi {len(products)} paket tur aktif ke: {output_path.resolve()}\n"
        f"     - Google Business Profile ID : {args.gbp_id}\n"
        f"     - Mode Harga Opsi            : {args.option_mode} (paritas website 2-traveler tier)\n"
        f"     - Domain Website Kanonis     : {org_data.get('websiteUrl', DEFAULT_SITE_URL)}"
    )

    if args.export_gbp_csv:
        args.export_gbp_csv.parent.mkdir(parents=True, exist_ok=True)
        export_gbp_manual_csv(
            contracts=active_contracts,
            csv_path=args.export_gbp_csv,
            gbp_id=args.gbp_id,
            base_url=str(org_data.get("websiteUrl") or DEFAULT_SITE_URL),
            cutoff_hours=args.cutoff_hours,
            include_utm=not args.no_utm,
        )
        print(f"[OK] Berhasil mengekspor CSV bantu UI GBP ke: {args.export_gbp_csv.resolve()}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())