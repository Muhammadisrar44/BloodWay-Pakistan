#ifndef HASHMAP_H
#define HASHMAP_H

#include <string>
#include <vector>
#include <functional>

template <typename V>
class HashMap {
private:
    struct Entry {
        std::string key;
        V value;
        bool occupied;
        bool deleted;

        Entry() : key(""), value(), occupied(false), deleted(false) {}
        Entry(const std::string& k, const V& v, bool occ, bool del)
            : key(k), value(v), occupied(occ), deleted(del) {}
    };

    std::vector<Entry> table;
    size_t count;

    size_t hashKey(const std::string& key) const {
        std::hash<std::string> hasher;
        return hasher(key) % table.size();
    }

    void rehash() {
        std::vector<Entry> oldTable = table;
        table.assign(oldTable.size() * 2, Entry());
        count = 0;
        for (size_t i = 0; i < oldTable.size(); ++i) {
            if (oldTable[i].occupied && !oldTable[i].deleted) {
                insert(oldTable[i].key, oldTable[i].value);
            }
        }
    }

public:
    explicit HashMap(size_t initialCapacity = 32)
        : table(initialCapacity), count(0) {}

    void insert(const std::string& key, const V& value) {
        if ((count + 1) * 10 >= table.size() * 7) {
            rehash();
        }
        size_t idx = hashKey(key);
        size_t firstDeleted = table.size();

        for (size_t i = 0; i < table.size(); ++i) {
            size_t probe = (idx + i) % table.size();
            if (table[probe].occupied && !table[probe].deleted && table[probe].key == key) {
                table[probe].value = value;
                return;
            }
            if (table[probe].deleted && firstDeleted == table.size()) {
                firstDeleted = probe;
            }
            if (!table[probe].occupied && !table[probe].deleted) {
                size_t target = (firstDeleted != table.size()) ? firstDeleted : probe;
                table[target] = Entry(key, value, true, false);
                ++count;
                return;
            }
        }
    }

    bool get(const std::string& key, V& outValue) const {
        size_t idx = hashKey(key);
        for (size_t i = 0; i < table.size(); ++i) {
            size_t probe = (idx + i) % table.size();
            if (!table[probe].occupied && !table[probe].deleted) {
                return false;
            }
            if (table[probe].occupied && !table[probe].deleted && table[probe].key == key) {
                outValue = table[probe].value;
                return true;
            }
        }
        return false;
    }

    bool remove(const std::string& key) {
        size_t idx = hashKey(key);
        for (size_t i = 0; i < table.size(); ++i) {
            size_t probe = (idx + i) % table.size();
            if (!table[probe].occupied && !table[probe].deleted) {
                return false;
            }
            if (table[probe].occupied && !table[probe].deleted && table[probe].key == key) {
                table[probe].deleted = true;
                --count;
                return true;
            }
        }
        return false;
    }

    std::vector<std::pair<std::string, V> > entries() const {
        std::vector<std::pair<std::string, V> > result;
        for (size_t i = 0; i < table.size(); ++i) {
            if (table[i].occupied && !table[i].deleted) {
                result.push_back(std::make_pair(table[i].key, table[i].value));
            }
        }
        return result;
    }
};

#endif