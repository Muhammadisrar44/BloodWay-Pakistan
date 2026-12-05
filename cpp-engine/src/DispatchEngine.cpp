#include "../include/DispatchEngine.h"
#include <fstream>
#include <sstream>
#include <algorithm>
#include <cctype>

namespace {
std::string toLower(const std::string& s) {
    std::string res = s;
    for (size_t i = 0; i < res.size(); ++i) {
        res[i] = static_cast<char>(std::tolower(static_cast<unsigned char>(res[i])));
    }
    return res;
}

std::string escapeJson(const std::string& s) {
    std::string out;
    for (size_t i = 0; i < s.size(); ++i) {
        char c = s[i];
        if (c == '"') out += "\\\"";
        else if (c == '\\') out += "\\\\";
        else if (c == '\n' || c == '\r') out += " ";
        else out += c;
    }
    return out;
}

std::string extractString(const std::string& obj, const std::string& key) {
    std::string pattern = "\"" + key + "\"";
    size_t pos = obj.find(pattern);
    if (pos == std::string::npos) return "";
    size_t colon = obj.find(':', pos + pattern.size());
    if (colon == std::string::npos) return "";
    size_t firstQuote = obj.find('"', colon + 1);
    if (firstQuote == std::string::npos) return "";
    size_t endQuote = obj.find('"', firstQuote + 1);
    if (endQuote == std::string::npos) return "";
    return obj.substr(firstQuote + 1, endQuote - firstQuote - 1);
}

int extractInt(const std::string& obj, const std::string& key, int fallback = 0) {
    std::string pattern = "\"" + key + "\"";
    size_t pos = obj.find(pattern);
    if (pos == std::string::npos) return fallback;
    size_t colon = obj.find(':', pos + pattern.size());
    if (colon == std::string::npos) return fallback;
    size_t i = colon + 1;
    while (i < obj.size() && (obj[i] == ' ' || obj[i] == '\t' || obj[i] == '\n' || obj[i] == '\r')) ++i;
    bool neg = false;
    if (i < obj.size() && obj[i] == '-') {
        neg = true;
        ++i;
    }
    long val = 0;
    bool any = false;
    while (i < obj.size() && std::isdigit(static_cast<unsigned char>(obj[i]))) {
        any = true;
        val = val * 10 + (obj[i] - '0');
        ++i;
    }
    if (!any) return fallback;
    return static_cast<int>(neg ? -val : val);
}

std::vector<std::string> splitObjects(const std::string& arrayStr) {
    std::vector<std::string> items;
    int depth = 0;
    size_t start = std::string::npos;
    for (size_t i = 0; i < arrayStr.size(); ++i) {
        if (arrayStr[i] == '{') {
            if (depth == 0) start = i;
            ++depth;
        } else if (arrayStr[i] == '}') {
            --depth;
            if (depth == 0 && start != std::string::npos) {
                items.push_back(arrayStr.substr(start, i - start + 1));
                start = std::string::npos;
            }
        }
    }
    return items;
}
} // namespace

DispatchEngine::DispatchEngine(const std::string& filePath) : dataFilePath(filePath) {
    seedDefaultNetwork();
    loadFromFile();
}

void DispatchEngine::seedDefaultNetwork() {
    // Sahiwal Local Network
    graph.addUndirectedRoad("DHQ Teaching Hospital Sahiwal", "Sahiwal Medical College Hospital", 6);
    graph.addUndirectedRoad("DHQ Teaching Hospital Sahiwal", "Mian Muhammad Trust Hospital Sahiwal", 9);
    graph.addUndirectedRoad("DHQ Teaching Hospital Sahiwal", "Al-Shifa Hospital Sahiwal", 8);
    graph.addUndirectedRoad("Sahiwal Medical College Hospital", "Bashir Hospital Sahiwal", 7);
    graph.addUndirectedRoad("Al-Shifa Hospital Sahiwal", "Fatima Memorial Clinic Sahiwal", 5);

    // Bajaur, Malakand & KP Network
    graph.addUndirectedRoad("DHQ Hospital Khar Bajaur", "THQ Hospital Nawagai Bajaur", 18);
    graph.addUndirectedRoad("DHQ Hospital Khar Bajaur", "DHQ Hospital Timergara Dir", 55);
    graph.addUndirectedRoad("DHQ Hospital Timergara Dir", "Saidu Teaching Hospital Swat", 75);
    graph.addUndirectedRoad("DHQ Hospital Khar Bajaur", "Lady Reading Hospital Peshawar", 135);
    graph.addUndirectedRoad("Lady Reading Hospital Peshawar", "Khyber Teaching Hospital Peshawar", 15);
    graph.addUndirectedRoad("Khyber Teaching Hospital Peshawar", "Hayatabad Medical Complex Peshawar", 14);
    graph.addUndirectedRoad("Lady Reading Hospital Peshawar", "DHQ Hospital Mardan", 55);
    graph.addUndirectedRoad("DHQ Hospital Mardan", "PIMS Islamabad", 95);
    graph.addUndirectedRoad("PIMS Islamabad", "Ayub Teaching Hospital Abbottabad", 105);
    graph.addUndirectedRoad("Ayub Teaching Hospital Abbottabad", "Provincial Headquarters Hospital Gilgit", 540);
    graph.addUndirectedRoad("Provincial Headquarters Hospital Gilgit", "DHQ Hospital Skardu", 210);

    // Central Punjab & Islamabad
    graph.addUndirectedRoad("DHQ Teaching Hospital Sahiwal", "Jinnah Hospital Lahore", 120);
    graph.addUndirectedRoad("Jinnah Hospital Lahore", "Mayo Hospital Lahore", 16);
    graph.addUndirectedRoad("Jinnah Hospital Lahore", "Services Hospital Lahore", 12);
    graph.addUndirectedRoad("Jinnah Hospital Lahore", "Sheikh Zayed Hospital Lahore", 10);
    graph.addUndirectedRoad("Jinnah Hospital Lahore", "Shaukat Khanum Lahore", 15);
    graph.addUndirectedRoad("Mayo Hospital Lahore", "Children Hospital Lahore", 14);
    graph.addUndirectedRoad("Jinnah Hospital Lahore", "Allied Hospital Faisalabad", 105);
    graph.addUndirectedRoad("Allied Hospital Faisalabad", "DHQ Hospital Faisalabad", 12);
    graph.addUndirectedRoad("Mayo Hospital Lahore", "DHQ Teaching Hospital Gujranwala", 65);
    graph.addUndirectedRoad("DHQ Teaching Hospital Gujranwala", "Allama Iqbal Memorial Hospital Sialkot", 48);
    graph.addUndirectedRoad("DHQ Teaching Hospital Gujranwala", "Aziz Bhatti Shaheed Hospital Gujrat", 45);
    graph.addUndirectedRoad("Aziz Bhatti Shaheed Hospital Gujrat", "CMH Rawalpindi", 110);
    graph.addUndirectedRoad("CMH Rawalpindi", "Holy Family Hospital Rawalpindi", 12);
    graph.addUndirectedRoad("CMH Rawalpindi", "PIMS Islamabad", 18);
    graph.addUndirectedRoad("PIMS Islamabad", "Shifa International Islamabad", 14);
    graph.addUndirectedRoad("PIMS Islamabad", "Polyclinic Islamabad", 10);
    graph.addUndirectedRoad("PIMS Islamabad", "CMH Muzaffarabad", 145);
    graph.addUndirectedRoad("CMH Rawalpindi", "DHQ Hospital Mirpur AJK", 115);

    // South Punjab, Balochistan & Sindh
    graph.addUndirectedRoad("DHQ Teaching Hospital Sahiwal", "Nishtar Hospital Multan", 125);
    graph.addUndirectedRoad("Nishtar Hospital Multan", "CPEIC Multan", 10);
    graph.addUndirectedRoad("Nishtar Hospital Multan", "BVH Bahawalpur", 75);
    graph.addUndirectedRoad("BVH Bahawalpur", "Sheikh Zayed Hospital Rahim Yar Khan", 165);
    graph.addUndirectedRoad("Nishtar Hospital Multan", "DHQ Hospital DG Khan", 85);
    graph.addUndirectedRoad("DHQ Hospital DG Khan", "Bolan Medical Complex Quetta", 330);
    graph.addUndirectedRoad("Bolan Medical Complex Quetta", "Sandeman Provincial Hospital Quetta", 14);
    graph.addUndirectedRoad("Sandeman Provincial Hospital Quetta", "CMH Quetta", 12);
    graph.addUndirectedRoad("Bolan Medical Complex Quetta", "DHQ Hospital Gwadar", 520);
    graph.addUndirectedRoad("Sheikh Zayed Hospital Rahim Yar Khan", "Aga Khan University Hospital Karachi", 420);
    graph.addUndirectedRoad("Aga Khan University Hospital Karachi", "JPMC Karachi", 16);
    graph.addUndirectedRoad("Aga Khan University Hospital Karachi", "Liaquat National Hospital Karachi", 10);
    graph.addUndirectedRoad("JPMC Karachi", "Civil Hospital Karachi", 14);
    graph.addUndirectedRoad("JPMC Karachi", "Indus Hospital Karachi", 22);
    graph.addUndirectedRoad("Aga Khan University Hospital Karachi", "Ziauddin Hospital Karachi", 18);
    graph.addUndirectedRoad("Indus Hospital Karachi", "DHQ Hospital Gwadar", 440);
}

void DispatchEngine::loadFromFile() {
    std::ifstream in(dataFilePath.c_str());
    if (!in.is_open()) {
        supplies = {
            {"SUP-101", "Blood", "O-", 10, "DHQ Teaching Hospital Sahiwal", 24},
            {"SUP-102", "Blood", "O+", 28, "Jinnah Hospital Lahore", 30},
            {"SUP-103", "Blood", "A-", 8, "DHQ Hospital Khar Bajaur", 20},
            {"SUP-104", "Blood", "A+", 22, "Mayo Hospital Lahore", 26},
            {"SUP-105", "Blood", "B-", 6, "Aga Khan University Hospital Karachi", 18},
            {"SUP-106", "Blood", "B+", 25, "Sahiwal Medical College Hospital", 29},
            {"SUP-107", "Blood", "AB-", 5, "Shifa International Islamabad", 16},
            {"SUP-108", "Blood", "AB+", 16, "Nishtar Hospital Multan", 27},
            {"SUP-109", "Medicine", "Epinephrine", 35, "DHQ Teaching Hospital Sahiwal", 180},
            {"SUP-110", "Medicine", "Anti-Venom Serum", 14, "DHQ Hospital Khar Bajaur", 95},
            {"SUP-111", "Medicine", "Human Insulin", 50, "Services Hospital Lahore", 150},
            {"SUP-112", "Medicine", "Heparin", 28, "Aga Khan University Hospital Karachi", 140},
            {"SUP-113", "Medicine", "Tetanus Toxoid", 45, "Mian Muhammad Trust Hospital Sahiwal", 210},
            {"SUP-114", "Medicine", "Anti-Rabies Vaccine", 20, "Lady Reading Hospital Peshawar", 160}
        };

        requests = {
            {"REQ-201", "O-", 2, "Sahiwal Medical College Hospital", 1, 6, "DHQ Teaching Hospital Sahiwal", {"DHQ Teaching Hospital Sahiwal", "Sahiwal Medical College Hospital"}, "Queued"},
            {"REQ-202", "Anti-Venom Serum", 3, "THQ Hospital Nawagai Bajaur", 1, 18, "DHQ Hospital Khar Bajaur", {"DHQ Hospital Khar Bajaur", "THQ Hospital Nawagai Bajaur"}, "Queued"}
        };

        messages = {
            {"MSG-301", "Dr. Salman Tariq", "Sahiwal", "0300-6901122", "Hospital Query", "Need 2 units of O- packed RBCs at Sahiwal Medical College ICU."},
            {"MSG-302", "Irfan Ullah (Donor)", "Khar Bajaur", "0305-9182736", "Donor Offer", "O- blood donor available near DHQ Hospital Khar Bajaur."},
            {"MSG-303", "Usman Ghani (Donor)", "Lahore", "0321-4459810", "Donor Offer", "AB- plasma donor ready near Jinnah Hospital Lahore."}
        };
        saveToFile();
        return;
    }

    std::stringstream buffer;
    buffer << in.rdbuf();
    std::string content = buffer.str();
    if (content.empty()) return;

    size_t supKey = content.find("\"supplies\"");
    if (supKey != std::string::npos) {
        size_t lb = content.find('[', supKey);
        size_t rb = content.find(']', lb);
        if (lb != std::string::npos && rb != std::string::npos) {
            supplies.clear();
            std::vector<std::string> objs = splitObjects(content.substr(lb, rb - lb + 1));
            for (size_t i = 0; i < objs.size(); ++i) {
                SupplyUnit u;
                u.id = extractString(objs[i], "id");
                u.type = extractString(objs[i], "type");
                u.name = extractString(objs[i], "name");
                u.quantity = extractInt(objs[i], "quantity", 0);
                u.hub = extractString(objs[i], "hub");
                u.expiryDays = extractInt(objs[i], "expiryDays", 30);
                if (!u.id.empty()) supplies.push_back(u);
            }
        }
    }

    size_t reqKey = content.find("\"requests\"");
    if (reqKey != std::string::npos) {
        size_t lb = content.find('[', reqKey);
        size_t rb = content.find(']', lb);
        if (lb != std::string::npos && rb != std::string::npos) {
            requests.clear();
            std::vector<std::string> objs = splitObjects(content.substr(lb, rb - lb + 1));
            for (size_t i = 0; i < objs.size(); ++i) {
                DispatchRequest r;
                r.id = extractString(objs[i], "id");
                r.itemName = extractString(objs[i], "itemName");
                r.quantity = extractInt(objs[i], "quantity", 1);
                r.destination = extractString(objs[i], "destination");
                r.urgency = extractInt(objs[i], "urgency", 2);
                r.etaMinutes = extractInt(objs[i], "etaMinutes", 15);
                r.assignedHub = extractString(objs[i], "assignedHub");
                r.status = extractString(objs[i], "status");
                if (r.status.empty()) r.status = "Queued";
                if (!r.assignedHub.empty() && !r.destination.empty()) {
                    graph.shortestMinutes(r.assignedHub, r.destination, r.routePath);
                }
                if (!r.id.empty()) requests.push_back(r);
            }
        }
    }

    size_t msgKey = content.find("\"messages\"");
    if (msgKey != std::string::npos) {
        size_t lb = content.find('[', msgKey);
        size_t rb = content.find(']', lb);
        if (lb != std::string::npos && rb != std::string::npos) {
            messages.clear();
            std::vector<std::string> objs = splitObjects(content.substr(lb, rb - lb + 1));
            for (size_t i = 0; i < objs.size(); ++i) {
                InboxMessage m;
                m.id = extractString(objs[i], "id");
                m.senderName = extractString(objs[i], "senderName");
                m.city = extractString(objs[i], "city");
                m.contact = extractString(objs[i], "contact");
                m.category = extractString(objs[i], "category");
                m.message = extractString(objs[i], "message");
                if (!m.id.empty()) messages.push_back(m);
            }
        }
    }
}

void DispatchEngine::saveToFile() const {
    std::ofstream out(dataFilePath.c_str());
    if (!out.is_open()) return;

    out << "{\n  \"supplies\": [\n";
    for (size_t i = 0; i < supplies.size(); ++i) {
        const SupplyUnit& u = supplies[i];
        out << "    {\"id\": \"" << escapeJson(u.id)
            << "\", \"type\": \"" << escapeJson(u.type)
            << "\", \"name\": \"" << escapeJson(u.name)
            << "\", \"quantity\": " << u.quantity
            << ", \"hub\": \"" << escapeJson(u.hub)
            << "\", \"expiryDays\": " << u.expiryDays << "}";
        if (i + 1 < supplies.size()) out << ",";
        out << "\n";
    }
    out << "  ],\n  \"requests\": [\n";
    for (size_t i = 0; i < requests.size(); ++i) {
        const DispatchRequest& r = requests[i];
        out << "    {\"id\": \"" << escapeJson(r.id)
            << "\", \"itemName\": \"" << escapeJson(r.itemName)
            << "\", \"quantity\": " << r.quantity
            << ", \"destination\": \"" << escapeJson(r.destination)
            << "\", \"urgency\": " << r.urgency
            << ", \"etaMinutes\": " << r.etaMinutes
            << ", \"assignedHub\": \"" << escapeJson(r.assignedHub)
            << "\", \"status\": \"" << escapeJson(r.status) << "\"}";
        if (i + 1 < requests.size()) out << ",";
        out << "\n";
    }
    out << "  ],\n  \"messages\": [\n";
    for (size_t i = 0; i < messages.size(); ++i) {
        const InboxMessage& m = messages[i];
        out << "    {\"id\": \"" << escapeJson(m.id)
            << "\", \"senderName\": \"" << escapeJson(m.senderName)
            << "\", \"city\": \"" << escapeJson(m.city)
            << "\", \"contact\": \"" << escapeJson(m.contact)
            << "\", \"category\": \"" << escapeJson(m.category)
            << "\", \"message\": \"" << escapeJson(m.message) << "\"}";
        if (i + 1 < messages.size()) out << ",";
        out << "\n";
    }
    out << "  ]\n}\n";
}

int DispatchEngine::computeBestHub(const std::string& itemName, const std::string& destination, std::string& outHub, std::vector<std::string>& outPath) const {
    HashMap<std::vector<SupplyUnit> > indexMap;
    for (size_t i = 0; i < supplies.size(); ++i) {
        const SupplyUnit& u = supplies[i];
        if (u.quantity > 0 && toLower(u.name) == toLower(itemName)) {
            std::vector<SupplyUnit> bucket;
            indexMap.get(toLower(u.name), bucket);
            bucket.push_back(u);
            indexMap.insert(toLower(u.name), bucket);
        }
    }

    std::vector<SupplyUnit> matches;
    if (!indexMap.get(toLower(itemName), matches) || matches.empty()) {
        outHub = "External Sourcing";
        outPath.clear();
        outPath.push_back(destination);
        return 45;
    }

    int bestTime = 999999;
    std::string bestHub = matches[0].hub;
    std::vector<std::string> bestPath;
    bestPath.push_back(bestHub);
    if (bestHub != destination) bestPath.push_back(destination);

    for (size_t i = 0; i < matches.size(); ++i) {
        std::vector<std::string> p;
        int t = graph.shortestMinutes(matches[i].hub, destination, p);
        if (t >= 0 && t < bestTime) {
            bestTime = t;
            bestHub = matches[i].hub;
            bestPath = p;
        }
    }

    if (bestTime == 999999) {
        bestTime = 25;
    }
    outHub = bestHub;
    outPath = bestPath;
    return bestTime;
}

bool DispatchEngine::addSupply(const SupplyUnit& unit) {
    for (size_t i = 0; i < supplies.size(); ++i) {
        if (supplies[i].id == unit.id) return false;
    }
    graph.addNode(unit.hub);
    supplies.push_back(unit);
    saveToFile();
    return true;
}

bool DispatchEngine::updateSupplyQuantity(const std::string& id, int newQuantity) {
    for (size_t i = 0; i < supplies.size(); ++i) {
        if (supplies[i].id == id) {
            supplies[i].quantity = std::max(0, newQuantity);
            saveToFile();
            return true;
        }
    }
    return false;
}

bool DispatchEngine::deleteSupply(const std::string& id) {
    for (size_t i = 0; i < supplies.size(); ++i) {
        if (supplies[i].id == id) {
            supplies.erase(supplies.begin() + static_cast<long>(i));
            saveToFile();
            return true;
        }
    }
    return false;
}

std::vector<SupplyUnit> DispatchEngine::searchSupplies(const std::string& query) const {
    std::string q = toLower(query);
    std::vector<SupplyUnit> out;
    for (size_t i = 0; i < supplies.size(); ++i) {
        const SupplyUnit& s = supplies[i];
        if (q.empty() ||
            toLower(s.id).find(q) != std::string::npos ||
            toLower(s.name).find(q) != std::string::npos ||
            toLower(s.hub).find(q) != std::string::npos ||
            toLower(s.type).find(q) != std::string::npos) {
            out.push_back(s);
        }
    }
    return out;
}

DispatchRequest DispatchEngine::createRequest(const std::string& id, const std::string& itemName, int quantity, const std::string& destination, int urgency) {
    std::string hub;
    std::vector<std::string> path;
    int eta = computeBestHub(itemName, destination, hub, path);

    DispatchRequest req;
    req.id = id;
    req.itemName = itemName;
    req.quantity = std::max(1, quantity);
    req.destination = destination;
    req.urgency = (urgency < 1 || urgency > 3) ? 2 : urgency;
    req.etaMinutes = eta;
    req.assignedHub = hub;
    req.routePath = path;
    req.status = "Queued";

    requests.push_back(req);
    saveToFile();
    return req;
}

bool DispatchEngine::dispatchNext() {
    MinHeap<DispatchRequest> pq;
    for (size_t i = 0; i < requests.size(); ++i) {
        if (requests[i].status == "Queued") {
            pq.push(requests[i]);
        }
    }
    if (pq.empty()) return false;

    DispatchRequest nextReq = pq.top();
    for (size_t i = 0; i < requests.size(); ++i) {
        if (requests[i].id == nextReq.id) {
            requests[i].status = "Dispatched";
            for (size_t j = 0; j < supplies.size(); ++j) {
                if (toLower(supplies[j].name) == toLower(requests[i].itemName) &&
                    supplies[j].hub == requests[i].assignedHub &&
                    supplies[j].quantity > 0) {
                    int deduct = std::min(supplies[j].quantity, requests[i].quantity);
                    supplies[j].quantity -= deduct;
                    break;
                }
            }
            saveToFile();
            return true;
        }
    }
    return false;
}

bool DispatchEngine::deleteRequest(const std::string& id) {
    for (size_t i = 0; i < requests.size(); ++i) {
        if (requests[i].id == id) {
            requests.erase(requests.begin() + static_cast<long>(i));
            saveToFile();
            return true;
        }
    }
    return false;
}

void DispatchEngine::addHospitalRoute(const std::string& hubA, const std::string& hubB, int minutes) {
    graph.addUndirectedRoad(hubA, hubB, minutes);
}

void DispatchEngine::addMessage(const InboxMessage& msg) {
    messages.insert(messages.begin(), msg);
    saveToFile();
}

bool DispatchEngine::deleteMessage(const std::string& id) {
    for (size_t i = 0; i < messages.size(); ++i) {
        if (messages[i].id == id) {
            messages.erase(messages.begin() + static_cast<long>(i));
            saveToFile();
            return true;
        }
    }
    return false;
}

std::string DispatchEngine::exportStateJson() const {
    MinHeap<DispatchRequest> pq;
    for (size_t i = 0; i < requests.size(); ++i) {
        if (requests[i].status == "Queued") pq.push(requests[i]);
    }
    std::vector<DispatchRequest> orderedQueue = pq.sortedItems();
    std::vector<std::string> hospitalNodes = graph.nodes();

    std::ostringstream oss;
    oss << "{\n  \"hospitals\": [";
    for (size_t i = 0; i < hospitalNodes.size(); ++i) {
        oss << "\"" << escapeJson(hospitalNodes[i]) << "\"";
        if (i + 1 < hospitalNodes.size()) oss << ",";
    }
    oss << "],\n  \"supplies\": [";
    for (size_t i = 0; i < supplies.size(); ++i) {
        const SupplyUnit& u = supplies[i];
        oss << "{\"id\":\"" << escapeJson(u.id)
            << "\",\"type\":\"" << escapeJson(u.type)
            << "\",\"name\":\"" << escapeJson(u.name)
            << "\",\"quantity\":" << u.quantity
            << ",\"hub\":\"" << escapeJson(u.hub)
            << "\",\"expiryDays\":" << u.expiryDays << "}";
        if (i + 1 < supplies.size()) oss << ",";
    }
    oss << "],\n  \"priorityQueue\": [";
    for (size_t i = 0; i < orderedQueue.size(); ++i) {
        const DispatchRequest& r = orderedQueue[i];
        oss << "{\"id\":\"" << escapeJson(r.id)
            << "\",\"itemName\":\"" << escapeJson(r.itemName)
            << "\",\"quantity\":" << r.quantity
            << ",\"destination\":\"" << escapeJson(r.destination)
            << "\",\"urgency\":" << r.urgency
            << ",\"etaMinutes\":" << r.etaMinutes
            << ",\"assignedHub\":\"" << escapeJson(r.assignedHub)
            << "\",\"routePath\":[";
        for (size_t p = 0; p < r.routePath.size(); ++p) {
            oss << "\"" << escapeJson(r.routePath[p]) << "\"";
            if (p + 1 < r.routePath.size()) oss << ",";
        }
        oss << "],\"status\":\"" << escapeJson(r.status) << "\"}";
        if (i + 1 < orderedQueue.size()) oss << ",";
    }
    oss << "],\n  \"allRequests\": [";
    for (size_t i = 0; i < requests.size(); ++i) {
        const DispatchRequest& r = requests[i];
        oss << "{\"id\":\"" << escapeJson(r.id)
            << "\",\"itemName\":\"" << escapeJson(r.itemName)
            << "\",\"quantity\":" << r.quantity
            << ",\"destination\":\"" << escapeJson(r.destination)
            << "\",\"urgency\":" << r.urgency
            << ",\"etaMinutes\":" << r.etaMinutes
            << ",\"assignedHub\":\"" << escapeJson(r.assignedHub)
            << "\",\"routePath\":[";
        for (size_t p = 0; p < r.routePath.size(); ++p) {
            oss << "\"" << escapeJson(r.routePath[p]) << "\"";
            if (p + 1 < r.routePath.size()) oss << ",";
        }
        oss << "],\"status\":\"" << escapeJson(r.status) << "\"}";
        if (i + 1 < requests.size()) oss << ",";
    }
    oss << "],\n  \"messages\": [";
    for (size_t i = 0; i < messages.size(); ++i) {
        const InboxMessage& m = messages[i];
        oss << "{\"id\":\"" << escapeJson(m.id)
            << "\",\"senderName\":\"" << escapeJson(m.senderName)
            << "\",\"city\":\"" << escapeJson(m.city)
            << "\",\"contact\":\"" << escapeJson(m.contact)
            << "\",\"category\":\"" << escapeJson(m.category)
            << "\",\"message\":\"" << escapeJson(m.message) << "\"}";
        if (i + 1 < messages.size()) oss << ",";
    }
    oss << "]\n}\n";
    return oss.str();
}