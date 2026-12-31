---
title: "[Storage] LSM-Tree (Log-Structured Merge-Tree)"
date: 2026-07-10
categories: [study]
tags: [LSM-Tree, Storage, Database]
paper_review: false
summary: "삽입이 많은 환경에서 디스크 I/O를 줄이는 LSM-Tree의 구조와 rolling merge"
---

## LSM-Tree란?

- 삽입 작업이 빈번한 환경에서 디스크 I/O를 줄이기 위한 구조
- 여러 개의 계층적 트리로 구성
- 각 트리는 메모리 또는 디스크 상에 존재

## Two Component LSM-Tree (기본형)

![Two Component LSM-Tree](/assets/images/blog/study/lsm-tree/lsm-two-component.png)

- 메모리에 위치한 **C0 tree**
    - 모든 삽입 및 삭제가 먼저 반영됨
- 디스크에 위치한 **C1 tree**
    - 디렉토리 구조를 가지지만 순차 접근에 최적화되어 있음
- 컴포넌트가 더 많은 경우(C2, C3, …) C1 이후 레벨은 모두 디스크에 위치

## Insertion

1. 쓰기 요청이 들어옴
2. 복구(log recovery)를 위해 요청 내용을 디스크의 별도 순차 로그(sequential log)에 먼저 기록
    - C0가 volatile한 메모리에만 존재하기 때문에 기록
    - 디스크의 seek time을 최소화하기 위해 sequential하게 작성
3. C0 tree에 요청을 반영 → C0는 메모리 전용 트리이므로 디스크 I/O 없음
4. C0가 특정 임계 크기(threshold)에 도달하면 rolling merge를 통해 C0의 일부를 C1으로 이동

→ 매번 즉시 디스크에 쓰는 것이 아니라 모아서 처리하기 때문에 디스크의 순차 I/O 효율을 극대화함

## Rolling Merge

- C0의 데이터를 디스크에 있는 C1으로 merge하는 과정

![Rolling Merge](/assets/images/blog/study/lsm-tree/lsm-rolling-merge.png)

1. C1 트리의 leaf 노드들을 multi-page block 단위로 메모리에 읽어들임

    ```text
    [Page1|Page2|Page3|Page4|Page5] ← 이걸 통째로 한 번에 읽음
                  ↓
            메모리 버퍼 (block buffer)
    ```

2. C1의 leaf node와 C0의 leftmost leaf node 일부를 병합하여 새로운 leaf node를 생성
    - 일반적으로 256KB 정도의 블록 크기를 사용하여 디스크 arm 움직임을 줄임

    ```text
    C1 Block1 (이미 정렬됨):    [1, 10, 40, 80, 100]
    C0 해당 범위 (이미 정렬됨): [15, 50]

             ↓ 병합(merge)

    새로운 리프 노드: [1, 10, 15, 40, 50, 80, 100]
    ```

3. 새로운 leaf node들은 메모리 버퍼의 'filling block'에 기록되고, 일정 크기에 도달하면 디스크의 새로운 위치에 저장
    - 기존의 leaf node는 덮어쓰지 않고 새로운 위치에 쓰기 때문에 복구 시 데이터를 잃지 않음

4. merge된 leaf node의 참조 정보는 C1의 parent directory node에 반영됨

    ```text
    C1 (하나의 완전한 B-tree)
          [C1의 Parent Directory Node]
           /            |            \
      [C1 Leaf A]  [C1 Leaf B]   [C1 Leaf C]
    ```

1~4 과정을 반복하면서 C0 트리의 크기를 줄이고, 디스크에 있는 C1 트리는 점차 새로운 데이터를 포함하게 됨

→ 조금씩 나눠서(rolling) 병합하기 때문에 하나의 큰 merge가 시스템을 멈추게 하는 것을 방지함

## LSM-Tree가 빠른 이유

- 일정량의 삽입을 모은 뒤 한 번에 병합하여 multi-page block 단위로 순차 쓰기를 수행
- 따라서 Random I/O 없이 순차적으로만 디스크를 쓰기 때문에 seek time이 거의 발생하지 않음
- C1의 leaf level은 항상 100% 채워서 저장하므로 디스크 공간 활용률이 높음

## Delete

- insert와 동일하게 처리
- 삭제되었다는 정보를 담은 delete node를 C0에 삽입
- 실제 데이터 제거는 rolling merge가 해당 레코드를 만났을 때 지연되어(deferred) 이루어짐

## 읽기 연산 (Lookup)

- 특정 키를 찾으려면 C0부터 시작해서 C1, C2, … 순서로 탐색
- 최신 값은 상위 컴포넌트(C0에 가까운 쪽)에 있을 가능성이 높음
    - 대신 여러 컴포넌트를 탐색하는 비용(multi-component search cost)이 발생 ⇒ LSM-Tree의 trade-off

## 트레이드오프

- merge cost는 I/O cost에 amortized(상각)됨
    - 쓰기: 순차 디스크 쓰기로 변환되어 throughput이 높음
    - 읽기: 여러 컴포넌트를 확인해야 하므로 비용이 증가할 수 있음

> 그림 출처: P. O'Neil et al., "The Log-Structured Merge-Tree (LSM-Tree)", Acta Informatica, 1996
