#ifndef GRAPH_H
#define GRAPH_H

#include <string>
#include <vector>
#include <unordered_map>
#include <limits>
#include <queue>
#include <algorithm>

struct Edge {
    std::string to;
    int minutes;
};

class RouteGraph {
private:
    std::unordered_map<std::string, std::vector<Edge>> adj;

public:
    void addNode(const std::string& node) {
        if (adj.find(node) == adj.end()) {
            adj[node] = {};
        }
    }

    void addUndirectedRoad(const std::string& a, const std::string& b, int minutes) {
        if (minutes < 1) minutes = 1;
        addNode(a);
        addNode(b);
        adj[a].push_back({b, minutes});
        adj[b].push_back({a, minutes});
    }

    int shortestMinutes(const std::string& start, const std::string& target, std::vector<std::string>& pathOut) const {
        pathOut.clear();
        if (start == target) {
            pathOut.push_back(start);
            return 0;
        }
        if (adj.find(start) == adj.end() || adj.find(target) == adj.end()) {
            return -1;
        }

        const int INF = std::numeric_limits<int>::max();
        std::unordered_map<std::string, int> dist;
        std::unordered_map<std::string, std::string> parent;

        for (const auto& kv : adj) {
            dist[kv.first] = INF;
        }

        using Pair = std::pair<int, std::string>;
        std::priority_queue<Pair, std::vector<Pair>, std::greater<Pair>> pq;

        dist[start] = 0;
        pq.push({0, start});

        while (!pq.empty()) {
            int d = pq.top().first;
            std::string u = pq.top().second;
            pq.pop();

            if (d > dist[u]) continue;
            if (u == target) break;

            for (const auto& edge : adj.at(u)) {
                int nd = d + edge.minutes;
                if (nd < dist[edge.to]) {
                    dist[edge.to] = nd;
                    parent[edge.to] = u;
                    pq.push({nd, edge.to});
                }
            }
        }

        if (dist[target] == INF) return -1;

        std::string curr = target;
        while (curr != start) {
            pathOut.push_back(curr);
            auto it = parent.find(curr);
            if (it == parent.end()) {
                pathOut.clear();
                return -1;
            }
            curr = it->second;
        }
        pathOut.push_back(start);
        std::reverse(pathOut.begin(), pathOut.end());
        return dist[target];
    }

    std::vector<std::string> nodes() const {
        std::vector<std::string> list;
        for (const auto& kv : adj) {
            list.push_back(kv.first);
        }
        return list;
    }
};

#endif