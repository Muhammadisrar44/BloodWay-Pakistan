#ifndef MINHEAP_H
#define MINHEAP_H

#include <vector>
#include <stdexcept>

template <typename T>
class MinHeap {
private:
    std::vector<T> heap;

    void siftUp(size_t idx) {
        while (idx > 0) {
            size_t parent = (idx - 1) / 2;
            if (heap[idx] < heap[parent]) {
                T temp = heap[idx];
                heap[idx] = heap[parent];
                heap[parent] = temp;
                idx = parent;
            } else {
                break;
            }
        }
    }

    void siftDown(size_t idx) {
        size_t n = heap.size();
        while (true) {
            size_t left = 2 * idx + 1;
            size_t right = 2 * idx + 2;
            size_t smallest = idx;

            if (left < n && heap[left] < heap[smallest]) {
                smallest = left;
            }
            if (right < n && heap[right] < heap[smallest]) {
                smallest = right;
            }
            if (smallest != idx) {
                T temp = heap[idx];
                heap[idx] = heap[smallest];
                heap[smallest] = temp;
                idx = smallest;
            } else {
                break;
            }
        }
    }

public:
    void push(const T& item) {
        heap.push_back(item);
        siftUp(heap.size() - 1);
    }

    bool empty() const {
        return heap.empty();
    }

    size_t size() const {
        return heap.size();
    }

    const T& top() const {
        if (heap.empty()) {
            throw std::runtime_error("Heap is empty");
        }
        return heap.front();
    }

    T pop() {
        if (heap.empty()) {
            throw std::runtime_error("Heap is empty");
        }
        T topItem = heap.front();
        heap.front() = heap.back();
        heap.pop_back();
        if (!heap.empty()) {
            siftDown(0);
        }
        return topItem;
    }

    std::vector<T> sortedItems() const {
        MinHeap<T> copy = *this;
        std::vector<T> ordered;
        while (!copy.empty()) {
            ordered.push_back(copy.pop());
        }
        return ordered;
    }
};

#endif