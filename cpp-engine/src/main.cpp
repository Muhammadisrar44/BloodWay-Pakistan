#include "../include/DispatchEngine.h"
#include <iostream>
#include <string>

int main(int argc, char* argv[]) {
    std::string dataPath = "cpp-engine/data/records.json";
    DispatchEngine engine(dataPath);

    if (argc < 2) {
        std::cout << engine.exportStateJson();
        return 0;
    }

    std::string cmd = argv[1];

    if (cmd == "state") {
        std::cout << engine.exportStateJson();
    } else if (cmd == "search" && argc >= 3) {
        std::vector<SupplyUnit> matches = engine.searchSupplies(argv[2]);
        std::cout << "[";
        for (size_t i = 0; i < matches.size(); ++i) {
            const SupplyUnit& u = matches[i];
            std::cout << "{\"id\":\"" << u.id
                      << "\",\"type\":\"" << u.type
                      << "\",\"name\":\"" << u.name
                      << "\",\"quantity\":" << u.quantity
                      << ",\"hub\":\"" << u.hub
                      << "\",\"expiryDays\":" << u.expiryDays << "}";
            if (i + 1 < matches.size()) std::cout << ",";
        }
        std::cout << "]\n";
    } else if (cmd == "add-supply" && argc >= 8) {
        SupplyUnit u;
        u.id = argv[2];
        u.type = argv[3];
        u.name = argv[4];
        u.quantity = std::stoi(argv[5]);
        u.hub = argv[6];
        u.expiryDays = std::stoi(argv[7]);
        engine.addSupply(u);
        std::cout << engine.exportStateJson();
    } else if (cmd == "update-supply" && argc >= 4) {
        engine.updateSupplyQuantity(argv[2], std::stoi(argv[3]));
        std::cout << engine.exportStateJson();
    } else if (cmd == "delete-supply" && argc >= 3) {
        engine.deleteSupply(argv[2]);
        std::cout << engine.exportStateJson();
    } else if (cmd == "add-request" && argc >= 7) {
        engine.createRequest(
            argv[2],
            argv[3],
            std::stoi(argv[4]),
            argv[5],
            std::stoi(argv[6])
        );
        std::cout << engine.exportStateJson();
    } else if (cmd == "dispatch-next") {
        engine.dispatchNext();
        std::cout << engine.exportStateJson();
    } else if (cmd == "delete-request" && argc >= 3) {
        engine.deleteRequest(argv[2]);
        std::cout << engine.exportStateJson();
    } else if (cmd == "add-message" && argc >= 8) {
        InboxMessage m;
        m.id = argv[2];
        m.senderName = argv[3];
        m.city = argv[4];
        m.contact = argv[5];
        m.category = argv[6];
        m.message = argv[7];
        engine.addMessage(m);
        std::cout << engine.exportStateJson();
    } else if (cmd == "delete-message" && argc >= 3) {
        engine.deleteMessage(argv[2]);
        std::cout << engine.exportStateJson();
    } else {
        std::cout << engine.exportStateJson();
    }

    return 0;
}