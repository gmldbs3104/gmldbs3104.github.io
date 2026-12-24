---
title: "[Storage] Filebench 설치와 예제 실행"
date: 2026-07-06
categories: [study]
tags: [Filebench, Benchmark, Storage]
paper_review: false
summary: "파일 시스템·스토리지 벤치마크 Filebench 설치 방법 및 예제 실행"
---

[Filebench GitHub](https://github.com/filebench/filebench)을 참고하여 정리하였습니다.

## Filebench란?

- 다양한 종류의 워크로드를 생성할 수 있는 file system과 storage 벤치마크
- 기존 benchmark의 한계점을 해결 → flexible하고, 어플리케이션의 I/O 행동을 WML로 직접 정의(specify)할 수 있음
    - WML(Workload Model Language): 워크로드를 모델링하는 스크립트 언어
- 유저는 워크로드를 처음부터 직접 만들 수도 있고, Filebench에 기본으로 포함된 워크로드(workload personalities)를 그대로 사용할 수도 있음

## 설치 방법

### Step 1: 빌드 도구 설치

```bash
sudo apt-get update
sudo apt-get install -y build-essential libtool autoconf automake bison flex git
```

### Step 2: autotool 스크립트 생성

```bash
libtoolize
aclocal
autoheader
automake --add-missing
autoconf
```

### Step 3: 컴파일 및 설치

#### 설치 전 확인

yacc와 lex가 설치되어 있어야 함

```bash
# 설치 확인
yacc --version
lex --version

# 없다면 설치
sudo apt-get update
sudo apt-get install -y bison flex
# bison → yacc, flex → lex 역할을 하는 오픈소스
```

#### 설치

```bash
./configure
make
sudo make install
```

## 예제

### User-defined workloads

- workload personality는 `.f` 확장자 파일에 저장됨

#### GitHub에 있는 example 1

- 스레드가 open → read → close 동작을 60초 동안 반복 (read throughput test)

**파일 만들기**

```bash
nano readfiles.f
```

**파일 내용**

```bash
# 테스트할 대상(데이터) 정의
# /tmp에 16KB 파일 10,000개로 구성된 파일셋 testF를 만들고, 실행 전에 미리 생성(prealloc)
define fileset name="testF",entries=10000,filesize=16k,prealloc,path="/tmp"

# 누가 무엇을 할지 정의
# 프로세스 2개 → 각 프로세스마다 스레드 3개
define process name="readerP",instances=2 {
  thread name="readerT",instances=3 {
    flowop openfile name="openOP",filesetname="testF"
    flowop readwholefile name="readOP",filesetname="testF"
    flowop closefile name="closeOP"
  }
}

run 60
```

**실행 로그**

```bash
heeyun@heeyun-MS-7E13:~/filebench$ filebench -f readfiles.f
Filebench Version 1.5-alpha3
WARNING: Could not open /proc/sys/kernel/shmmax file!
It means that you probably ran Filebench not as a root. Filebench will not increase shared
region limits in this case, which can lead to the failures on certain workloads.
0.000: Allocated 177MB of shared memory
0.000: Fileset has no directory width around line 3
0.001: Populating and pre-allocating filesets
0.006: testF populated: 10000 files, avg. dir. width = 0, avg. dir. depth = -0.0, 0 leafdirs, 156.250MB total size
0.006: Removing testF tree (if exists)
0.157: Pre-allocating directories in testF tree
0.239: Pre-allocating files in testF tree
0.330: Waiting for pre-allocation to finish (in case of a parallel pre-allocation)
0.330: Population and pre-allocation of filesets completed
0.330: Starting 2 readerP instances
1.331: Running...
61.338: Run took 60 seconds...
61.338: Per-Operation Breakdown
closeOP              38573951ops   642834ops/s   0.0mb/s    0.000ms/op [0.000ms - 0.666ms]
readOP               38573951ops   642834ops/s 10044.3mb/s    0.002ms/op [0.001ms - 9.700ms]
openOP               38573956ops   642834ops/s   0.0mb/s    0.002ms/op [0.001ms - 2.347ms]
61.338: IO Summary: 115721858 ops 1928501.119 ops/s 642834/0 rd/wr 10044.3mb/s 0.001ms/op
61.338: Shutting down processes
```

**로그 흐름 분석**

| 시간 | 로그 | 코드의 어느 부분 / 무슨 일이 일어났나 |
|---|---|---|
| 0.000 | `Allocated 177MB of shared memory` | filebench가 프로세스/스레드/통계를 관리할 공유 메모리 영역을 먼저 확보 (워크로드 실행 전 준비 단계) |
| 0.000 | `Fileset has no directory width around line 3` | `define fileset` 줄에서 `dirwidth`(디렉토리당 파일 분산 수)를 안 정해줘서 나오는 경고. 치명적이지 않음, 모든 파일이 한 디렉토리 레벨에 들어감 |
| 0.001~0.330 | `Populating and pre-allocating filesets` ~ `Population and pre-allocation completed` | **`define fileset` 실행**: `/tmp`에 testF 디렉토리 트리를 만들고 16KB짜리 파일 10,000개를 실제로 디스크에 써서 미리 생성. 총 156.25MB |
| 0.330 | `Starting 2 readerP instances` | **`define process` 실행 시작**: process 2개, 각 3개 스레드(총 6개)가 fork/생성됨 |
| 1.331 | `Running...` | 모든 스레드가 준비 완료되어 실제 `flowop`(open → read → close) 반복 루프 시작 |
| 61.338 | `Run took 60 seconds...` | **`run 60` 완료**: 지정한 60초가 지나서 워크로드 종료, 그동안 누적된 통계 집계 |

**실행 결과**

```bash
closeOP              38573951ops   642834ops/s   0.0mb/s    0.000ms/op [0.000ms - 0.666ms]
readOP               38573951ops   642834ops/s 10044.3mb/s    0.002ms/op [0.001ms - 9.700ms]
openOP               38573956ops   642834ops/s   0.0mb/s    0.002ms/op [0.001ms - 2.347ms]
```

- closeOP: 60초 동안 파일을 열고 닫은 횟수 (38,573,951번)
- readOP: 같은 횟수만큼 파일을 끝까지 읽음 → throughput: 10044.3mb/s
