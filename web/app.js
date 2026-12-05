const suppliesBody = document.getElementById("suppliesBody");
const publicStockBody = document.getElementById("publicStockBody");
const requestsBody = document.getElementById("requestsBody");
const inboxList = document.getElementById("inboxList");
const searchInput = document.getElementById("searchInput");

const FACILITY_DIRECTORY = {
  // Bajaur, Dir, Swat, Mardan & Peshawar (KP)
  "DHQ Hospital Khar Bajaur": {
    coords: [34.7440, 71.5240],
    type: "Government Hospital",
    phone: "0942-220014",
    hours: "24/7 Emergency"
  },
  "THQ Hospital Nawagai Bajaur": {
    coords: [34.6752, 71.4258],
    type: "Government Hospital",
    phone: "0942-230102",
    hours: "24/7 Emergency"
  },
  "DHQ Hospital Timergara Dir": {
    coords: [34.8280, 71.8418],
    type: "Government Hospital",
    phone: "0945-822211",
    hours: "24/7 Emergency"
  },
  "Saidu Teaching Hospital Swat": {
    coords: [34.7495, 72.3572],
    type: "Government Hospital",
    phone: "0946-9240121",
    hours: "24/7 Emergency & Blood Bank"
  },
  "DHQ Hospital Mardan": {
    coords: [34.1986, 72.0404],
    type: "Government Hospital",
    phone: "0937-9230112",
    hours: "24/7 Emergency"
  },
  "Lady Reading Hospital Peshawar": {
    coords: [34.0069, 71.5645],
    type: "Government Hospital",
    phone: "091-9211441",
    hours: "24/7 Emergency & Blood Bank"
  },
  "Khyber Teaching Hospital Peshawar": {
    coords: [33.9985, 71.4847],
    type: "Government Hospital",
    phone: "091-9224301",
    hours: "24/7 Emergency"
  },
  "Hayatabad Medical Complex Peshawar": {
    coords: [33.9935, 71.4452],
    type: "Government Hospital",
    phone: "091-9217140",
    hours: "24/7 Emergency"
  },
  "Ayub Teaching Hospital Abbottabad": {
    coords: [34.2055, 73.2414],
    type: "Government Hospital",
    phone: "0992-381907",
    hours: "24/7 Emergency"
  },

  // Sahiwal
  "DHQ Teaching Hospital Sahiwal": {
    coords: [30.6682, 73.1114],
    type: "Government Hospital",
    phone: "040-9200411",
    hours: "24/7 Emergency & Blood Bank"
  },
  "Sahiwal Medical College Hospital": {
    coords: [30.6548, 73.0825],
    type: "Government Hospital",
    phone: "040-9200580",
    hours: "24/7 Emergency"
  },
  "Mian Muhammad Trust Hospital Sahiwal": {
    coords: [30.6715, 73.1021],
    type: "Medical Center",
    phone: "040-4220190",
    hours: "24/7 Emergency"
  },
  "Al-Shifa Hospital Sahiwal": {
    coords: [30.6630, 73.1180],
    type: "Medical Center",
    phone: "040-4461200",
    hours: "24/7"
  },
  "Bashir Hospital Sahiwal": {
    coords: [30.6595, 73.0950],
    type: "Medical Center",
    phone: "040-4225500",
    hours: "24/7"
  },
  "Fatima Memorial Clinic Sahiwal": {
    coords: [30.6740, 73.1155],
    type: "Medicine Center",
    phone: "040-4228810",
    hours: "24/7 Pharmacy"
  },

  // Lahore
  "Jinnah Hospital Lahore": {
    coords: [31.4846, 74.2966],
    type: "Government Hospital",
    phone: "042-99231401",
    hours: "24/7 Emergency"
  },
  "Mayo Hospital Lahore": {
    coords: [31.5712, 74.3137],
    type: "Government Hospital",
    phone: "042-99211109",
    hours: "24/7 Emergency & Blood Bank"
  },
  "Services Hospital Lahore": {
    coords: [31.5422, 74.3324],
    type: "Government Hospital",
    phone: "042-99203402",
    hours: "24/7 Emergency"
  },
  "Sheikh Zayed Hospital Lahore": {
    coords: [31.5091, 74.3075],
    type: "Government Hospital",
    phone: "042-35865731",
    hours: "24/7 Emergency"
  },
  "Shaukat Khanum Lahore": {
    coords: [31.4469, 74.2682],
    type: "Medical Center",
    phone: "042-35905000",
    hours: "24/7 Oncology & Lab"
  },
  "Children Hospital Lahore": {
    coords: [31.4697, 74.3426],
    type: "Government Hospital",
    phone: "042-99260095",
    hours: "24/7 Pediatric Emergency"
  },

  // Islamabad & Rawalpindi
  "PIMS Islamabad": {
    coords: [33.7024, 73.0537],
    type: "Government Hospital",
    phone: "051-9261170",
    hours: "24/7 Emergency & Blood Bank"
  },
  "Shifa International Islamabad": {
    coords: [33.6754, 73.0672],
    type: "Medical Center",
    phone: "051-8463000",
    hours: "24/7 Emergency & Pharmacy"
  },
  "Polyclinic Islamabad": {
    coords: [33.7205, 73.0801],
    type: "Government Hospital",
    phone: "051-9218301",
    hours: "24/7 Emergency"
  },
  "CMH Rawalpindi": {
    coords: [33.5889, 73.0479],
    type: "Government Hospital",
    phone: "051-5566611",
    hours: "24/7 Emergency"
  },
  "Holy Family Hospital Rawalpindi": {
    coords: [33.6388, 73.0715],
    type: "Government Hospital",
    phone: "051-9290325",
    hours: "24/7 Emergency"
  },

  // Central Punjab
  "Allied Hospital Faisalabad": {
    coords: [31.4487, 73.0815],
    type: "Government Hospital",
    phone: "041-9210081",
    hours: "24/7 Emergency"
  },
  "DHQ Hospital Faisalabad": {
    coords: [31.4180, 73.0791],
    type: "Government Hospital",
    phone: "041-9200424",
    hours: "24/7 Emergency"
  },
  "DHQ Teaching Hospital Gujranwala": {
    coords: [32.1617, 74.1883],
    type: "Government Hospital",
    phone: "055-9200401",
    hours: "24/7 Emergency"
  },
  "Allama Iqbal Memorial Hospital Sialkot": {
    coords: [32.4945, 74.5229],
    type: "Government Hospital",
    phone: "052-9250211",
    hours: "24/7 Emergency"
  },
  "Aziz Bhatti Shaheed Hospital Gujrat": {
    coords: [32.5731, 74.0789],
    type: "Government Hospital",
    phone: "053-9260205",
    hours: "24/7 Emergency"
  },

  // Multan & South Punjab
  "Nishtar Hospital Multan": {
    coords: [30.2016, 71.4472],
    type: "Government Hospital",
    phone: "061-9200234",
    hours: "24/7 Emergency & Blood Bank"
  },
  "CPEIC Multan": {
    coords: [30.1835, 71.4562],
    type: "Government Hospital",
    phone: "061-9201350",
    hours: "24/7 Cardiac Emergency"
  },
  "BVH Bahawalpur": {
    coords: [29.3956, 71.6836],
    type: "Government Hospital",
    phone: "062-9250411",
    hours: "24/7 Emergency"
  },
  "Sheikh Zayed Hospital Rahim Yar Khan": {
    coords: [28.4212, 70.2989],
    type: "Government Hospital",
    phone: "068-9230161",
    hours: "24/7 Emergency"
  },
  "DHQ Hospital DG Khan": {
    coords: [30.0489, 70.6455],
    type: "Government Hospital",
    phone: "064-9260120",
    hours: "24/7 Emergency"
  },

  // Karachi & Sindh
  "Aga Khan University Hospital Karachi": {
    coords: [24.8920, 67.0747],
    type: "Blood Bank",
    phone: "021-34861000",
    hours: "24/7 Blood Bank & Emergency"
  },
  "JPMC Karachi": {
    coords: [24.8522, 67.0439],
    type: "Government Hospital",
    phone: "021-99201300",
    hours: "24/7 Emergency"
  },
  "Liaquat National Hospital Karachi": {
    coords: [24.8901, 67.0678],
    type: "Medical Center",
    phone: "021-34412000",
    hours: "24/7 Emergency"
  },
  "Civil Hospital Karachi": {
    coords: [24.8594, 67.0103],
    type: "Government Hospital",
    phone: "021-99215740",
    hours: "24/7 Emergency"
  },
  "Indus Hospital Karachi": {
    coords: [24.8172, 67.1128],
    type: "Blood Bank",
    phone: "021-35112709",
    hours: "24/7 Blood Bank & Care"
  },
  "Ziauddin Hospital Karachi": {
    coords: [24.8138, 67.0300],
    type: "Medical Center",
    phone: "021-35862937",
    hours: "24/7 Emergency"
  },
  "Liaquat University Hospital Hyderabad": {
    coords: [25.3887, 68.3688],
    type: "Government Hospital",
    phone: "022-9213305",
    hours: "24/7 Emergency"
  },

  // Balochistan
  "Bolan Medical Complex Quetta": {
    coords: [30.1798, 66.9750],
    type: "Government Hospital",
    phone: "081-9213191",
    hours: "24/7 Emergency"
  },
  "Sandeman Provincial Hospital Quetta": {
    coords: [30.1945, 67.0097],
    type: "Government Hospital",
    phone: "081-9202311",
    hours: "24/7 Emergency"
  },
  "CMH Quetta": {
    coords: [30.2140, 67.0325],
    type: "Government Hospital",
    phone: "081-5601100",
    hours: "24/7 Emergency"
  },
  "DHQ Hospital Gwadar": {
    coords: [25.1264, 62.3225],
    type: "Government Hospital",
    phone: "086-4210066",
    hours: "24/7 Emergency"
  },

  // AJK & Gilgit-Baltistan
  "CMH Muzaffarabad": {
    coords: [34.3700, 73.4711],
    type: "Government Hospital",
    phone: "05822-920411",
    hours: "24/7 Emergency"
  },
  "DHQ Hospital Mirpur AJK": {
    coords: [33.1484, 73.7518],
    type: "Government Hospital",
    phone: "05827-921211",
    hours: "24/7 Emergency"
  },
  "Provincial Headquarters Hospital Gilgit": {
    coords: [35.9208, 74.3144],
    type: "Government Hospital",
    phone: "05811-922266",
    hours: "24/7 Emergency"
  },
  "DHQ Hospital Skardu": {
    coords: [35.2971, 75.6333],
    type: "Government Hospital",
    phone: "05815-920045",
    hours: "24/7 Emergency"
  }
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanLabel(value, maxLen = 120) {
  return String(value ?? "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function cleanPhoneNumber(value) {
  const cleaned = String(value ?? "")
    .replace(/[^0-9+\-\s]/g, "")
    .trim()
    .slice(0, 24);
  return cleaned || "1122";
}

function toSafeTelHref(phone) {
  const digits = String(phone ?? "").replace(/[^0-9+]/g, "");
  return `tel:${digits || "1122"}`;
}

function safeParseStorageObject(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (_) {
    return {};
  }
}

const rawSavedCoords = safeParseStorageObject("bloodway_custom_hospitals");
const rawSavedFacilities = safeParseStorageObject("bloodway_custom_facilities");

const customSaved = {};
Object.entries(rawSavedCoords).forEach(([name, coords]) => {
  const safeName = cleanLabel(name, 100);
  if (
    safeName &&
    Array.isArray(coords) &&
    coords.length === 2 &&
    Number.isFinite(Number(coords[0])) &&
    Number.isFinite(Number(coords[1]))
  ) {
    customSaved[safeName] = [Number(coords[0]), Number(coords[1])];
  }
});

const customFacilities = {};
Object.entries(rawSavedFacilities).forEach(([name, info]) => {
  const safeName = cleanLabel(name, 100);
  if (safeName && info && typeof info === "object") {
    const coords =
      Array.isArray(info.coords) &&
      info.coords.length === 2 &&
      Number.isFinite(Number(info.coords[0])) &&
      Number.isFinite(Number(info.coords[1]))
        ? [Number(info.coords[0]), Number(info.coords[1])]
        : customSaved[safeName] || null;

    customFacilities[safeName] = {
      coords,
      type: cleanLabel(info.type || "Medical Center", 40) || "Medical Center",
      phone: cleanPhoneNumber(info.phone || "1122"),
      hours: cleanLabel(info.hours || "24/7", 40) || "24/7"
    };
  }
});

const HOSPITAL_GPS = {};
const HOSPITAL_CONTACTS = {};

Object.entries(FACILITY_DIRECTORY).forEach(([name, info]) => {
  HOSPITAL_GPS[name] = info.coords;
  HOSPITAL_CONTACTS[name] = info.phone;
});

Object.entries(customSaved).forEach(([name, coords]) => {
  HOSPITAL_GPS[name] = coords;
});

Object.entries(customFacilities).forEach(([name, info]) => {
  if (info.coords) HOSPITAL_GPS[name] = info.coords;
  if (info.phone) HOSPITAL_CONTACTS[name] = info.phone;
});

let map = null;
let routeLayer = null;
let markersLayer = null;
let currentState = { supplies: [], priorityQueue: [], allRequests: [], messages: [], hospitals: [] };

function getFacilityInfo(name) {
  const key = cleanLabel(name, 100);
  if (FACILITY_DIRECTORY[key]) return FACILITY_DIRECTORY[key];
  if (customFacilities[key]) return customFacilities[key];
  if (HOSPITAL_GPS[key]) {
    return {
      coords: HOSPITAL_GPS[key],
      type: "Medical Center",
      phone: HOSPITAL_CONTACTS[key] || "1122",
      hours: "24/7"
    };
  }
  return {
    coords: null,
    type: "Medical Center",
    phone: "1122",
    hours: "24/7"
  };
}

function getHospitalPhone(name) {
  return getFacilityInfo(name).phone || "1122";
}

function switchMode(tab) {
  const allowed = new Set(["need", "have", "ops"]);
  const activeTab = allowed.has(tab) ? tab : "need";
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === activeTab);
  });
  ["need", "have", "ops"].forEach(name => {
    const el = document.getElementById(`panel-${name}`);
    if (el) el.classList.toggle("hidden", name !== activeTab);
  });
}

function syncHospitalDatalist() {
  const dl = document.getElementById("hospitalPresets");
  dl.innerHTML = Object.keys(HOSPITAL_GPS)
    .sort()
    .map(name => `<option value="${escapeHtml(name)}"></option>`)
    .join("");
  document.getElementById("statHospitals").textContent = Object.keys(HOSPITAL_GPS).length;
}

function selectAsStockHub(name) {
  const safeName = cleanLabel(name, 100);
  switchMode("have");
  document.getElementById("supHub").value = safeName;
  const info = getFacilityInfo(safeName);
  document.getElementById("routeDetails").innerHTML =
    `Selected <strong>${escapeHtml(safeName)}</strong> (${escapeHtml(info.type)} · ${escapeHtml(info.phone)}) to publish stock.`;
}

function selectAsDestination(name) {
  const safeName = cleanLabel(name, 100);
  switchMode("need");
  document.getElementById("findDest").value = safeName;
  const info = getFacilityInfo(safeName);
  document.getElementById("routeDetails").innerHTML =
    `Selected <strong>${escapeHtml(safeName)}</strong> (${escapeHtml(info.type)} · ${escapeHtml(info.phone)}) as destination.`;
}

function addMarkerToMap(name, coords, isCustom = false) {
  const safeName = cleanLabel(name, 100);
  const info = getFacilityInfo(safeName);
  const phone = cleanPhoneNumber(info.phone);
  const marker = L.circleMarker(coords, {
    radius: isCustom ? 7 : 6,
    fillColor: isCustom ? "#1d4ed8" : "#0f766e",
    color: "#ffffff",
    weight: 1.5,
    opacity: 1,
    fillOpacity: 0.92
  });

  const container = document.createElement("div");
  container.style.minWidth = "225px";

  const titleEl = document.createElement("strong");
  titleEl.textContent = safeName;
  container.appendChild(titleEl);
  container.appendChild(document.createElement("br"));

  const metaSmall = document.createElement("small");
  metaSmall.textContent = `${info.type} · ${info.hours || "24/7"}`;
  container.appendChild(metaSmall);
  container.appendChild(document.createElement("br"));

  const phoneSmall = document.createElement("small");
  phoneSmall.appendChild(document.createTextNode("Phone: "));
  const telLink = document.createElement("a");
  telLink.href = toSafeTelHref(phone);
  telLink.textContent = phone;
  phoneSmall.appendChild(telLink);
  container.appendChild(phoneSmall);
  container.appendChild(document.createElement("br"));

  const gpsSmall = document.createElement("small");
  gpsSmall.textContent = `GPS: ${Number(coords[0]).toFixed(4)}, ${Number(coords[1]).toFixed(4)}`;
  container.appendChild(gpsSmall);

  const btnRow = document.createElement("div");
  btnRow.style.marginTop = "8px";
  btnRow.style.display = "flex";
  btnRow.style.gap = "5px";
  btnRow.style.flexWrap = "wrap";

  const needBtn = document.createElement("button");
  needBtn.type = "button";
  needBtn.textContent = "I Need Here";
  needBtn.style.cssText =
    "padding:5px 8px;font-size:11px;background:#0f766e;color:#fff;border:none;border-radius:4px;cursor:pointer";
  needBtn.addEventListener("click", () => selectAsDestination(safeName));

  const hubBtn = document.createElement("button");
  hubBtn.type = "button";
  hubBtn.textContent = "+ Add Stock Here";
  hubBtn.style.cssText =
    "padding:5px 8px;font-size:11px;background:#fff;border:1px solid #cbd5e1;border-radius:4px;cursor:pointer";
  hubBtn.addEventListener("click", () => selectAsStockHub(safeName));

  btnRow.appendChild(needBtn);
  btnRow.appendChild(hubBtn);
  container.appendChild(btnRow);

  marker.bindPopup(container);
  marker.addTo(markersLayer);
  return marker;
}

function initRealMap() {
  map = L.map("pakistanMap").setView([30.3753, 69.3451], 5);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);

  Object.entries(HOSPITAL_GPS).forEach(([name, coords]) => {
    addMarkerToMap(name, coords, Boolean(customSaved[name] || customFacilities[name]));
  });

  map.on("click", async e => {
    const lat = Number(e.latlng.lat);
    const lng = Number(e.latlng.lng);
    const details = document.getElementById("routeDetails");
    details.textContent = `Checking location at ${lat.toFixed(4)}, ${lng.toFixed(4)}...`;

    let detectedName = "";
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`
      );
      const geo = await resp.json();
      const addr = geo.address || {};
      const place =
        geo.name ||
        addr.hospital ||
        addr.clinic ||
        addr.suburb ||
        addr.town ||
        addr.city ||
        addr.county ||
        "Medical Center";
      const city = addr.city || addr.town || addr.district || addr.state_district || "Pakistan";
      detectedName = place.toLowerCase().includes(city.toLowerCase()) ? place : `${place}, ${city}`;
    } catch (_) {
      detectedName = `Medical Point (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
    }

    const rawName = window.prompt("Confirm Hospital / Blood Bank / Medicine Center name:", detectedName);
    const cleanName = cleanLabel(rawName, 100);
    if (!cleanName) return;

    const cleanType =
      cleanLabel(
        window.prompt("Type (Government Hospital / Blood Bank / Medicine Center):", "Government Hospital"),
        40
      ) || "Medical Center";
    const cleanPhone = cleanPhoneNumber(
      window.prompt("Real phone or WhatsApp number (e.g. 040-9200411 or 0300-1234567):", "1122")
    );

    HOSPITAL_GPS[cleanName] = [lat, lng];
    HOSPITAL_CONTACTS[cleanName] = cleanPhone;
    customSaved[cleanName] = [lat, lng];
    customFacilities[cleanName] = {
      coords: [lat, lng],
      type: cleanType,
      phone: cleanPhone,
      hours: "24/7"
    };

    localStorage.setItem("bloodway_custom_hospitals", JSON.stringify(customSaved));
    localStorage.setItem("bloodway_custom_facilities", JSON.stringify(customFacilities));

    syncHospitalDatalist();
    const m = addMarkerToMap(cleanName, [lat, lng], true);
    m.openPopup();
    selectAsDestination(cleanName);
  });
}

function focusRegion(region) {
  if (!map) return;
  const views = {
    pakistan: [[30.3753, 69.3451], 5],
    bajaur: [[34.7440, 71.5240], 11],
    sahiwal: [[30.6650, 73.1050], 13],
    lahore: [[31.5204, 74.3187], 12],
    islamabad: [[33.6844, 73.0479], 12],
    karachi: [[24.8607, 67.0511], 12]
  };
  const target = views[region] || views.pakistan;
  map.setView(target[0], target[1]);
}

function approxMinutes(coordA, coordB) {
  const toRad = d => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(coordB[0] - coordA[0]);
  const dLon = toRad(coordB[1] - coordA[1]);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coordA[0])) * Math.cos(toRad(coordB[0])) * Math.sin(dLon / 2) ** 2;
  const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(5, Math.round((km * 1.25) / 0.85));
}

function drawDirectRoute(sourceHub, destHospital, itemName, etaMinutes, shouldScroll = false) {
  if (!map || !routeLayer) return;
  routeLayer.clearLayers();

  const srcKey = cleanLabel(sourceHub, 100);
  const dstKey = cleanLabel(destHospital, 100);
  const safeItem = cleanLabel(itemName, 80);
  const safeEta = Number.isFinite(Number(etaMinutes)) ? Math.max(1, Number(etaMinutes)) : 15;

  const c1 = HOSPITAL_GPS[srcKey];
  const c2 = HOSPITAL_GPS[dstKey];
  const details = document.getElementById("routeDetails");

  if (c1 && c2) {
    const line = L.polyline([c1, c2], {
      color: "#0f766e",
      weight: 4.5,
      opacity: 0.92
    }).addTo(routeLayer);

    L.circleMarker(c1, {
      radius: 8,
      fillColor: "#1d4ed8",
      color: "#ffffff",
      weight: 2,
      fillOpacity: 1
    })
      .bindPopup(`<strong>Available At (Source):</strong> ${escapeHtml(srcKey)}`)
      .addTo(routeLayer);

    L.circleMarker(c2, {
      radius: 8,
      fillColor: "#b91c1c",
      color: "#ffffff",
      weight: 2,
      fillOpacity: 1
    })
      .bindPopup(`<strong>Patient Hospital (Destination):</strong> ${escapeHtml(dstKey)}`)
      .addTo(routeLayer);

    map.fitBounds(line.getBounds(), { padding: [45, 45] });
    details.innerHTML =
      `<strong>Route Shown (${escapeHtml(safeItem)}):</strong> ${escapeHtml(srcKey)} → ${escapeHtml(dstKey)} (Approx. ${safeEta} min)`;
  } else if (c1) {
    map.setView(c1, 13);
    details.innerHTML = `<strong>Available At:</strong> ${escapeHtml(srcKey)}`;
  }

  if (shouldScroll) {
    document.getElementById("pakistanMap").scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function drawRouteOnMap(routePath = [], eta = null, item = "") {
  if (Array.isArray(routePath) && routePath.length >= 2) {
    drawDirectRoute(routePath[0], routePath[routePath.length - 1], item, eta, true);
  }
}

function openDirectMessageBox(targetHospital, itemName, qtyNeeded, destHospital) {
  const safeTarget = cleanLabel(targetHospital, 100);
  const safeItem = cleanLabel(itemName, 80);
  const safeDest = cleanLabel(destHospital, 100);
  const safeQty = Math.max(1, Number(qtyNeeded) || 1);
  const info = getFacilityInfo(safeTarget);
  const phone = cleanPhoneNumber(info.phone);
  const box = document.getElementById("directAlertBox");
  box.classList.remove("hidden");

  box.innerHTML = `
    <div class="alert-head">
      <span>Direct Contact & Message — ${escapeHtml(safeTarget)} (${escapeHtml(info.type)})</span>
      <a class="call-link" href="${escapeHtml(toSafeTelHref(phone))}">Call ${escapeHtml(phone)}</a>
    </div>
    <textarea id="directMsgInput" rows="2" maxlength="400">Urgent requirement: ${safeQty} unit(s) of ${safeItem} needed at ${safeDest}. Please confirm availability/dispatch or contact immediately.</textarea>
    <div class="alert-actions">
      <button type="button" id="sendDirectMsgBtn" class="btn btn-primary btn-sm">Send Message & Auto-Confirm</button>
    </div>
    <div id="autoResponseNotice" class="auto-reply-box hidden"></div>
  `;

  document.getElementById("sendDirectMsgBtn").addEventListener("click", () => {
    sendDirectHospitalMessage(safeTarget, safeItem, safeQty, phone);
  });

  document.getElementById("directMsgInput").focus();
}

async function sendDirectHospitalMessage(targetHospital, itemName, qtyNeeded, phone) {
  const inputEl = document.getElementById("directMsgInput");
  const text = cleanLabel(inputEl ? inputEl.value : "", 400);
  if (!text) return;

  const res = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      senderName: "Dispatch Desk Request",
      city: targetHospital,
      contact: phone,
      category: "Urgent Need",
      message: text
    })
  });
  if (!res.ok) return;
  applyState(await res.json());

  const notice = document.getElementById("autoResponseNotice");
  if (notice) {
    notice.classList.remove("hidden");
    notice.innerHTML =
      `<strong>Automatic Response (${escapeHtml(targetHospital)}):</strong> Requirement logged for <strong>${Number(qtyNeeded)}× ${escapeHtml(itemName)}</strong>. Duty desk (${escapeHtml(phone)}) has received your alert; please also call directly in life-threatening emergencies.`;
  }
}

function quickSelectStock(itemName, sourceHub) {
  switchMode("need");
  document.getElementById("findItem").value = cleanLabel(itemName, 80);
  const dest = cleanLabel(document.getElementById("findDest").value, 100);
  const c1 = HOSPITAL_GPS[sourceHub];
  const c2 = HOSPITAL_GPS[dest];
  const eta = c1 && c2 ? approxMinutes(c1, c2) : 15;
  drawDirectRoute(sourceHub, dest || sourceHub, itemName, eta, true);
}

function createActionButton(label, variantClass, onClickHandler) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `btn ${variantClass} btn-sm`;
  btn.textContent = label;
  btn.addEventListener("click", onClickHandler);
  return btn;
}

document.getElementById("finderForm").addEventListener("submit", e => {
  e.preventDefault();
  const itemQuery = cleanLabel(document.getElementById("findItem").value, 80);
  const destHospital = cleanLabel(document.getElementById("findDest").value, 100);
  const qtyNeeded = Math.max(1, Number(document.getElementById("findQty").value) || 1);
  const urgency = [1, 2, 3].includes(Number(document.getElementById("findUrgency").value))
    ? Number(document.getElementById("findUrgency").value)
    : 1;

  if (!itemQuery || !destHospital) return;

  const matches = (currentState.supplies || []).filter(
    s => Number(s.quantity) > 0 && cleanLabel(s.name, 80).toLowerCase() === itemQuery.toLowerCase()
  );

  const box = document.getElementById("finderResultBox");
  box.classList.remove("hidden");
  document.getElementById("directAlertBox").classList.add("hidden");
  box.innerHTML = "";

  if (!matches.length) {
    const title = document.createElement("div");
    title.className = "result-title";
    title.textContent = `No direct stock of "${itemQuery}" listed right now`;

    const meta = document.createElement("div");
    meta.className = "result-meta";
    meta.textContent = "You can log an emergency request or message/call the hospital desk directly.";

    const list = document.createElement("div");
    list.className = "result-list";

    const row = document.createElement("div");
    row.className = "result-item";

    const rowSpan = document.createElement("span");
    rowSpan.innerHTML = `<strong>${escapeHtml(destHospital)}</strong> · ${escapeHtml(getHospitalPhone(destHospital))}`;

    const msgBtn = createActionButton("Message / Call", "btn-secondary", () => {
      openDirectMessageBox(destHospital, itemQuery, qtyNeeded, destHospital);
    });

    row.appendChild(rowSpan);
    row.appendChild(msgBtn);
    list.appendChild(row);

    const bcastBtn = document.createElement("button");
    bcastBtn.type = "button";
    bcastBtn.className = "btn btn-primary full-btn";
    bcastBtn.textContent = "Broadcast Emergency Request";
    bcastBtn.addEventListener("click", () => {
      submitEmergencyOrder(itemQuery, qtyNeeded, destHospital, urgency);
    });

    box.appendChild(title);
    box.appendChild(meta);
    box.appendChild(list);
    box.appendChild(bcastBtn);
    return;
  }

  const destCoords = HOSPITAL_GPS[destHospital];
  const ranked = matches
    .map(m => {
      const hubName = cleanLabel(m.hub, 100);
      const itemName = cleanLabel(m.name, 80);
      const srcCoords = HOSPITAL_GPS[hubName];
      const eta = srcCoords && destCoords ? approxMinutes(srcCoords, destCoords) : 20;
      return {
        ...m,
        hub: hubName,
        name: itemName,
        eta,
        phone: getHospitalPhone(hubName)
      };
    })
    .sort((a, b) => a.eta - b.eta);

  const best = ranked[0];
  drawDirectRoute(best.hub, destHospital, best.name, best.eta, false);

  const title = document.createElement("div");
  title.className = "result-title";
  title.textContent = `Nearest Facility Found: ${best.hub} (${best.eta} min away)`;

  const meta = document.createElement("div");
  meta.className = "result-meta";
  meta.innerHTML =
    `<strong>${escapeHtml(best.name)}</strong> has <strong>${Number(best.quantity)} units</strong> available (Expires in ${Number(best.expiryDays)}d · Desk: ${escapeHtml(best.phone)}).`;

  const list = document.createElement("div");
  list.className = "result-list";

  ranked.forEach(r => {
    const itemRow = document.createElement("div");
    itemRow.className = "result-item";

    const infoSpan = document.createElement("span");
    infoSpan.innerHTML =
      `<strong>${escapeHtml(r.hub)}</strong> · ${Number(r.quantity)} units (${r.eta} min · ${escapeHtml(r.phone)})`;

    const group = document.createElement("div");
    group.className = "action-group";

    const routeBtn = createActionButton("Show Route", "btn-secondary", () => {
      drawDirectRoute(r.hub, destHospital, r.name, r.eta, true);
    });

    const contactBtn = createActionButton("Message / Call", "btn-secondary", () => {
      openDirectMessageBox(r.hub, r.name, qtyNeeded, destHospital);
    });

    group.appendChild(routeBtn);
    group.appendChild(contactBtn);
    itemRow.appendChild(infoSpan);
    itemRow.appendChild(group);
    list.appendChild(itemRow);
  });

  const reqBtn = document.createElement("button");
  reqBtn.type = "button";
  reqBtn.className = "btn btn-primary full-btn";
  reqBtn.textContent = `Request Dispatch from ${best.hub}`;
  reqBtn.addEventListener("click", () => {
    submitEmergencyOrder(best.name, qtyNeeded, destHospital, urgency);
  });

  box.appendChild(title);
  box.appendChild(meta);
  box.appendChild(list);
  box.appendChild(reqBtn);
});

async function submitEmergencyOrder(itemName, quantity, destination, urgency) {
  const res = await fetch("/api/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      itemName: cleanLabel(itemName, 80),
      quantity: Math.max(1, Number(quantity) || 1),
      destination: cleanLabel(destination, 100),
      urgency: [1, 2, 3].includes(Number(urgency)) ? Number(urgency) : 1
    })
  });
  if (!res.ok) return;
  applyState(await res.json());
  switchMode("ops");
}

function urgencyLabel(u) {
  if (Number(u) === 1) return `<span class="badge-p1">P1 Critical</span>`;
  if (Number(u) === 2) return `<span class="badge-p2">P2 Urgent</span>`;
  return `<span class="badge-p3">P3 Normal</span>`;
}

function updateStats(state) {
  const bloodUnits = (state.supplies || [])
    .filter(s => s.type === "Blood")
    .reduce((sum, s) => sum + Math.max(0, Number(s.quantity || 0)), 0);
  const medUnits = (state.supplies || [])
    .filter(s => s.type === "Medicine")
    .reduce((sum, s) => sum + Math.max(0, Number(s.quantity || 0)), 0);

  document.getElementById("statBlood").textContent = bloodUnits;
  document.getElementById("statMed").textContent = medUnits;
  document.getElementById("statQueue").textContent = (state.priorityQueue || []).length;
  document.getElementById("statHospitals").textContent = Object.keys(HOSPITAL_GPS).length;
}

function renderSupplies(items) {
  publicStockBody.innerHTML = "";
  suppliesBody.innerHTML = "";

  if (!items || !items.length) {
    publicStockBody.innerHTML = `<tr><td colspan="6">No matching blood or medicine available.</td></tr>`;
    suppliesBody.innerHTML = `<tr><td colspan="5">No stock records found.</td></tr>`;
    return;
  }

  items.forEach(item => {
    const safeName = cleanLabel(item.name, 80);
    const safeType = cleanLabel(item.type, 30);
    const safeHub = cleanLabel(item.hub, 100);
    const safeId = cleanLabel(item.id, 40);
    const qty = Math.max(0, Number(item.quantity) || 0);
    const days = Math.max(1, Number(item.expiryDays) || 1);

    const pubTr = document.createElement("tr");
    pubTr.innerHTML = `
      <td><strong>${escapeHtml(safeName)}</strong></td>
      <td>${escapeHtml(safeType)}</td>
      <td>${qty} units</td>
      <td>${escapeHtml(safeHub)}</td>
      <td>${days}d</td>
      <td></td>
    `;
    const locateBtn = createActionButton("Locate", "btn-secondary", () => {
      quickSelectStock(safeName, safeHub);
    });
    pubTr.lastElementChild.appendChild(locateBtn);
    publicStockBody.appendChild(pubTr);

    const mgrTr = document.createElement("tr");
    mgrTr.innerHTML = `
      <td>${escapeHtml(safeId)}</td>
      <td><strong>${escapeHtml(safeName)}</strong></td>
      <td>${qty}</td>
      <td>${escapeHtml(safeHub)}</td>
      <td></td>
    `;
    const actGroup = document.createElement("div");
    actGroup.className = "action-group";
    actGroup.appendChild(createActionButton("+1", "btn-secondary", () => adjustQty(safeId, qty + 1)));
    actGroup.appendChild(
      createActionButton("-1", "btn-secondary", () => adjustQty(safeId, Math.max(0, qty - 1)))
    );
    actGroup.appendChild(createActionButton("Del", "btn-secondary", () => deleteSupply(safeId)));
    mgrTr.lastElementChild.appendChild(actGroup);
    suppliesBody.appendChild(mgrTr);
  });
}

function renderRequests(priorityQueue, allRequests) {
  requestsBody.innerHTML = "";
  const queuedIds = new Set((priorityQueue || []).map(r => r.id));
  const ordered = [
    ...(priorityQueue || []),
    ...(allRequests || []).filter(r => !queuedIds.has(r.id))
  ];

  if (!ordered.length) {
    requestsBody.innerHTML = `<tr><td colspan="9">No active dispatch requests.</td></tr>`;
    return;
  }

  ordered.forEach(req => {
    const safeId = cleanLabel(req.id, 40);
    const safeItem = cleanLabel(req.itemName, 80);
    const safeHub = cleanLabel(req.assignedHub, 100);
    const safeDest = cleanLabel(req.destination, 100);
    const statusClass = req.status === "Dispatched" ? "status-dispatched" : "status-queued";

    const tr = document.createElement("tr");
    tr.className = "selectable-row";
    tr.innerHTML = `
      <td>${escapeHtml(safeId)}</td>
      <td><strong>${escapeHtml(safeItem)}</strong></td>
      <td>${Math.max(1, Number(req.quantity) || 1)}</td>
      <td>${escapeHtml(safeHub)}</td>
      <td>${escapeHtml(safeDest)}</td>
      <td>${urgencyLabel(req.urgency)}</td>
      <td>${Math.max(1, Number(req.etaMinutes) || 10)}m</td>
      <td class="${statusClass}">${escapeHtml(cleanLabel(req.status, 25))}</td>
      <td></td>
    `;
    tr.addEventListener("click", () => {
      drawDirectRoute(safeHub, safeDest, safeItem, req.etaMinutes, true);
    });

    const delCell = tr.lastElementChild;
    delCell.addEventListener("click", ev => ev.stopPropagation());
    delCell.appendChild(createActionButton("Del", "btn-secondary", () => deleteRequest(safeId)));
    requestsBody.appendChild(tr);
  });
}

function renderMessages(messages) {
  inboxList.innerHTML = "";
  if (!messages || !messages.length) {
    inboxList.innerHTML = `<div class="hint">No inbox messages yet.</div>`;
    return;
  }

  messages.forEach(m => {
    const safeId = cleanLabel(m.id, 40);
    const card = document.createElement("div");
    card.className = "msg-card";
    card.innerHTML = `
      <div class="msg-top">
        <span class="msg-sender">${escapeHtml(cleanLabel(m.senderName, 80))} · ${escapeHtml(cleanLabel(m.city, 80))}</span>
        <span class="msg-tag">${escapeHtml(cleanLabel(m.category, 30))}</span>
      </div>
      <div class="msg-body">${escapeHtml(cleanLabel(m.message, 400))}</div>
      <div class="msg-meta">
        <span>Contact: <strong>${escapeHtml(cleanPhoneNumber(m.contact))}</strong></span>
        <span class="msg-del-slot"></span>
      </div>
    `;
    const delBtn = createActionButton("Delete", "btn-secondary", () => deleteMessage(safeId));
    card.querySelector(".msg-del-slot").appendChild(delBtn);
    inboxList.appendChild(card);
  });
}

function applyState(state) {
  if (!state || typeof state !== "object") return;
  currentState = state;
  updateStats(state);
  renderSupplies(state.supplies || []);
  renderRequests(state.priorityQueue || [], state.allRequests || []);
  renderMessages(state.messages || []);
}

async function loadState() {
  const res = await fetch("/api/state");
  if (res.ok) applyState(await res.json());
}

async function adjustQty(id, quantity) {
  const res = await fetch("/api/supplies/quantity", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: cleanLabel(id, 40), quantity: Math.max(0, Number(quantity) || 0) })
  });
  if (res.ok) applyState(await res.json());
}

async function deleteSupply(id) {
  const res = await fetch(`/api/supplies/${encodeURIComponent(cleanLabel(id, 40))}`, { method: "DELETE" });
  if (res.ok) applyState(await res.json());
}

async function deleteRequest(id) {
  const res = await fetch(`/api/requests/${encodeURIComponent(cleanLabel(id, 40))}`, { method: "DELETE" });
  if (res.ok) applyState(await res.json());
}

async function deleteMessage(id) {
  const res = await fetch(`/api/messages/${encodeURIComponent(cleanLabel(id, 40))}`, { method: "DELETE" });
  if (res.ok) applyState(await res.json());
}

document.getElementById("addSupplyForm").addEventListener("submit", async e => {
  e.preventDefault();
  const rawType = document.getElementById("supType").value;
  const payload = {
    type: rawType === "Medicine" ? "Medicine" : "Blood",
    name: cleanLabel(document.getElementById("supName").value, 80),
    quantity: Math.max(1, Number(document.getElementById("supQty").value) || 1),
    hub: cleanLabel(document.getElementById("supHub").value, 100),
    expiryDays: Math.max(1, Number(document.getElementById("supExpiry").value) || 25)
  };
  if (!payload.name || !payload.hub) return;

  const res = await fetch("/api/supplies", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) return;
  applyState(await res.json());
  if (HOSPITAL_GPS[payload.hub]) {
    map.setView(HOSPITAL_GPS[payload.hub], 13);
  }
  e.target.reset();
});

document.getElementById("dispatchNextBtn").addEventListener("click", async () => {
  const res = await fetch("/api/dispatch-next", { method: "POST" });
  if (res.ok) applyState(await res.json());
});

document.getElementById("inboxForm").addEventListener("submit", async e => {
  e.preventDefault();
  const rawCat = document.getElementById("msgCategory").value;
  const allowedCat = new Set(["Urgent Need", "Donor Offer", "Hospital Query"]);
  const payload = {
    senderName: cleanLabel(document.getElementById("msgSender").value, 80),
    city: cleanLabel(document.getElementById("msgCity").value, 80),
    contact: cleanPhoneNumber(document.getElementById("msgContact").value),
    category: allowedCat.has(rawCat) ? rawCat : "Urgent Need",
    message: cleanLabel(document.getElementById("msgText").value, 400)
  };
  if (!payload.senderName || !payload.city || !payload.message) return;

  const res = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) return;
  applyState(await res.json());
  e.target.reset();
});

searchInput.addEventListener("input", async () => {
  const q = cleanLabel(searchInput.value, 80);
  if (!q) return renderSupplies(currentState.supplies || []);
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
  if (res.ok) {
    const data = await res.json();
    renderSupplies(data.items || []);
  }
});

document.getElementById("mapSearchForm").addEventListener("submit", async e => {
  e.preventDefault();
  const query = cleanLabel(document.getElementById("mapSearchInput").value, 100);
  if (!query) return;

  const details = document.getElementById("routeDetails");
  const lowerQ = query.toLowerCase();

  const existingEntry = Object.entries(HOSPITAL_GPS).find(([name]) =>
    name.toLowerCase().includes(lowerQ)
  );

  if (existingEntry) {
    const [matchedName, coords] = existingEntry;
    map.setView(coords, 14);
    const marker = addMarkerToMap(matchedName, coords, Boolean(customSaved[matchedName] || customFacilities[matchedName]));
    marker.openPopup();
    details.innerHTML =
      `Located <strong>${escapeHtml(matchedName)}</strong>. Click "I Need Here" or "+ Add Stock Here" in the map popup.`;
    return;
  }

  details.textContent = `Searching "${query}" in Pakistan...`;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=pk&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    const results = await res.json();

    if (!Array.isArray(results) || !results.length) {
      details.textContent = `No exact match found for "${query}". Try adding city name (e.g. "Hospital Khar Bajaur").`;
      return;
    }

    const place = results[0];
    const lat = Number(place.lat);
    const lng = Number(place.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      details.textContent = "Invalid location coordinates received.";
      return;
    }

    const shortTitle = cleanLabel(String(place.display_name || query).split(",").slice(0, 2).join(","), 100);
    HOSPITAL_GPS[shortTitle] = [lat, lng];
    customSaved[shortTitle] = [lat, lng];
    localStorage.setItem("bloodway_custom_hospitals", JSON.stringify(customSaved));

    syncHospitalDatalist();
    map.setView([lat, lng], 14);
    const newMarker = addMarkerToMap(shortTitle, [lat, lng], true);
    newMarker.openPopup();
    selectAsDestination(shortTitle);
  } catch (_) {
    details.textContent = "Map search failed. Check internet connection and try again.";
  }
});

syncHospitalDatalist();
initRealMap();
loadState();