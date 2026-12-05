#ifndef DISPATCHENGINE_H
#define DISPATCHENGINE_H

#include <string>
#include <vector>
#include "HashMap.h"
#include "MinHeap.h"
#include "Graph.h"

struct SupplyUnit {
    std::string id;
    std::string type;       // "Blood" or "Medicine"
    std::string name;       // e.g. "O-", "Epinephrine"
    int quantity;
    std::string hub;        // e.g. "PIMS Islamabad"
    int expiryDays;
};

struct DispatchRequest {
    std::string id;
    std::string itemName;
    int quantity;
    std::string destination;
    int urgency;            // 1 = Critical, 2 = Urgent, 3 = Normal
    int etaMinutes;
    std::string assignedHub;
    std::vector<std::string> routePath;
    std::string status;     // "Queued" or "Dispatched"

    bool operator<(const DispatchRequest& other) const {
        if (urgency != other.urgency) return urgency < other.urgency;
        return etaMinutes < other.etaMinutes;
    }
};

struct InboxMessage {
    std::string id;
    std::string senderName;
    std::string city;
    std::string contact;
    std::string category;   // "Donor Offer", "Urgent Need", "Hospital Query"
    std::string message;
};

class DispatchEngine {
private:
    std::string dataFilePath;
    std::vector<SupplyUnit> supplies;
    std::vector<DispatchRequest> requests;
    std::vector<InboxMessage> messages;
    RouteGraph graph;

    void seedDefaultNetwork();
    void loadFromFile();
    void saveToFile() const;
    int computeBestHub(const std::string& itemName, const std::string& destination, std::string& outHub, std::vector<std::string>& outPath) const;

public:
    explicit DispatchEngine(const std::string& filePath);

    bool addSupply(const SupplyUnit& unit);
    bool updateSupplyQuantity(const std::string& id, int newQuantity);
    bool deleteSupply(const std::string& id);
    std::vector<SupplyUnit> searchSupplies(const std::string& query) const;

    DispatchRequest createRequest(const std::string& id, const std::string& itemName, int quantity, const std::string& destination, int urgency);
    bool dispatchNext();
    bool deleteRequest(const std::string& id);

    void addHospitalRoute(const std::string& hubA, const std::string& hubB, int minutes);
    void addMessage(const InboxMessage& msg);
    bool deleteMessage(const std::string& id);

    std::string exportStateJson() const;
};

#endif