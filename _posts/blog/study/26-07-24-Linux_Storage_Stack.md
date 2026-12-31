---
title: "[Linux] 리눅스 스토리지 스택 (커널 6.18 기준)"
date: 2026-07-24
categories: [study]
tags: [Linux, Kernel, Storage, VFS, blk-mq]
paper_review: false
summary: "리눅스 커널에 대해 공부해봤습니다."
---

![The Linux Storage Stack Diagram (Linux Kernel 6.18)](/assets/images/blog/study/linux-storage-stack/linux-storage-stack-6.18.png)

> 그림 출처: [The Linux Storage Stack Diagram](https://www.thomas-krenn.com/en/wiki/Linux_Storage_Stack_Diagram) (Werner Fischer, Thomas-Krenn), CC-BY-SA 4.0

위 다이어그램을 위에서부터 따라 내려가면서 각 계층을 정리했습니다.

## Synchronous vs Asynchronous I/O

### Synchronous Kernel I/O

- thread starts an I/O operation
- enters a wait state until the I/O request has completed

### Asynchronous Kernel I/O

- thread sends an I/O request to the kernel
- continues processing other jobs until the kernel signals that the I/O request has completed

### Asynchronous User-space I/O

- SPDK (Storage Performance Development Kit)
- set of tools and libraries for writing high performance user-mode storage applications
- the bedrock of SPDK is a user space, polled-mode, asynchronous, lockless NVMe driver

## VFS

- syscall과 실제 파일시스템 사이에 놓인 추상화 계층
- 애플리케이션은 어떤 파일시스템을 사용하는지 몰라도 항상 같은 인터페이스로 접근 가능
- 공통 자료구조(inode, dentry, file object, superblock)가 VFS에서 정의됨

### Block-based FS

- 블록 디바이스 위에 얹히는 파일시스템
    - 마운트 시 실제 블록 디바이스를 인자로 받음

    ```bash
    mount -t ext4 /dev/sda1 /mnt/data
    ```

- 로컬에서 bio를 만들어 그 아래 블록 계층 → 드라이버 → 실제 블록 디바이스로 내려감
- 사용자 데이터를 디스크에 실제로 쓸 때 주로 사용하는 경로

#### ext4

- VFS 인터페이스의 구현체
- 핵심 역할: 파일의 논리적 오프셋을 블록 디바이스의 물리 블록 번호로 번역하고, 그 번역표를 크래시에서도 살아남게 관리하는 것
- **extent**: 파일의 한 영역을 디스크상의 연속된 블록 영역으로 매핑
    - (파일 내 논리 시작 위치, 길이, 디스크상 물리 시작 블록) 세 값만으로 연속 구간을 표현
    - 파일의 위치 정보는 아이노드에 담기고, 조각이 많아지면 extent B-tree로 확장됨
- **지연 할당(delayed allocation)**: 쓰기 시 페이지 캐시에만 데이터를 복사하고 블록 수만 예약해 둠
    - writeback 시점에 mballoc이 최종 크기를 알고 나서 buddy 비트맵과 preallocation을 활용해 물리 블록을 한 번에 배치함
- **저널(JBD2)**: 예약된 아이노드 8번이 가리키는 연속 영역
    - 메타데이터 변경은 JBD2 트랜잭션으로 묶여 저널에 먼저 기록됨
    - 크래시 이후에는 commit 블록이 있는 트랜잭션만 replay하므로 전체 fsck 없이 빠르게 복구됨
- free space fragmentation은 발생하지만, 비트맵 기반이라 할당 실패가 아닌 extent 개수 증가로 나타남
- 스냅샷, 데이터 체크섬, 압축은 지원하지 않음

### Network FS

- 로컬에서 bio를 만들지 않고 네트워크 스택을 통해 원격 서버로 나감
- 실제 저장은 다른 시스템에서 일어나고, 로컬 블록 계층은 관여하지 않음

### Stackable FS

- 자기만의 backing 디바이스(실제 블록 디바이스)가 없고, 다른 하위 파일시스템 위에 겹쳐 얹혀서 동작 = 실제 저장은 아래 파일시스템에 위임하는 구조
    - 마운트 시 디바이스 대신 디렉토리(이미 마운트되어 있는 다른 파일시스템 상의 경로)를 받음

    ```bash
    mount -t overlay overlay \
      -o lowerdir=/base,upperdir=/diff,workdir=/work /merged
    ```

- bio를 만들지 않음
- ex) overlayfs가 요청을 받음 → ext4 같은 실제 FS로 내려보냄
- ex) 컨테이너 이미지 계층

### FUSE (Filesystem in Userspace)

- 커널의 FUSE 모듈이 요청을 직접 처리하지 않고 유저스페이스 데몬으로 올려보내는 구조 → 데몬이 자체적으로 I/O 수행
    - 데몬: 백그라운드에서 계속 떠 있으면서 요청이 오면 처리해 주는 프로세스

### Pseudo FS

- backing store가 아예 없고, 커널이 프로세스/시스템 정보를 그때그때 만들어 파일처럼 보여줌 (ex. proc, sysfs)
- 정보 저장이 아닌 정보 조회 / 커널 동작 변경 용도

### Special purpose FS

- 메모리에 얹혀 있는 파일시스템 (ex. tmpfs, ramfs)
- pseudo FS와의 차이점: 실제 파일 데이터를 담지만, 그 backing이 디스크가 아닌 RAM

### Raw flash

- FTL이 없는 NAND/NOR flash용 파일시스템 (ex. ubifs, jffs2)
    - FTL(Flash Translation Layer): SSD나 메모리카드의 NAND 플래시를 일반 하드디스크처럼 사용할 수 있게 해주는 소프트웨어/펌웨어 계층
- 블록 계층(bio → blk-mq)을 타지 않고 MTD 서브시스템으로 직접 내려감
- 주로 임베디드 환경에서 사용

### VFS 자료구조

#### Superblock

- 마운트된 파일시스템을 표현
- 각 파일시스템별로 구현되며, 파일시스템을 기술하는 정보를 저장
- `linux/fs.h`에 정의된 `super_block` 구조체로 표현하고, 동작은 `super_operations` 구조체로 표현
- `super_operations`에는 `write_inode()`, `sync_fs()` 등 특정 파일시스템에 대해 커널이 호출하는 함수가 들어있음

#### inode

- 파일시스템의 각 파일을 표현
- 커널이 파일이나 디렉토리를 관리하는 데 필요한 모든 정보를 담고 있음
- 아이노드 객체는 파일에 접근할 때 메모리에서만 생성됨
- `inode_operations`에는 `create()`, `link()` 등 특정 파일에 대해 커널이 호출하는 함수가 들어있음

#### dentry

- 경로를 구성하는 요소인 디렉토리 항목을 표현
- VFS는 디렉토리를 파일의 일종으로 간주 → 그러나 경로명 탐색 같은 디렉토리 전용 작업이 많음 → 이를 위해 디렉토리 항목(dentry) 개념을 도입
- `dentry_operations`에는 `d_compare()`, `d_delete()` 등 특정 디렉토리 항목에 대해 커널이 호출하는 함수가 들어있음

#### file

- 프로세스가 사용하는 열린 파일을 표현
- `file_operations`에는 `read()`, `write()` 등 열린 파일에 대해 프로세스가 호출하는 함수가 들어있음

## 스토리지 타깃 (LIO, nvmet)

### LIO (Linux-IO Target)

- 리눅스 커널에 내장된 SCSI 타깃 프레임워크
- 리눅스 머신을 스토리지 서버로 만들어주는 기능
- 일반적인 흐름: 로컬 애플리케이션 → VFS → 파일시스템 → 블록 계층 → 디바이스
- LIO 흐름: I/O가 원격 시스템에서 머신 안으로 들어오는 진입점 역할을 함
    - 원격 initiator가 I/O 요청을 보내면 로컬의 backing storage로 연결해서 실제 블록 I/O로 처리함
- LIO로 들어오는 경로가 네트워크만이 아니라 아래쪽에서 올라올 수도 있음 (loop 형태)
    - 같은 머신이 스토리지를 소비하는 쪽(initiator)과 제공하는 쪽(target)이 모두 될 수 있음

### nvmet (NVMe Target)

- LIO의 NVMe 버전
- 리눅스 머신을 NVMe-oF(NVMe over Fabrics) 타깃(서버)으로 만들어, 로컬 저장소를 원격 NVMe 호스트에게 NVMe 네임스페이스로 노출해줌
- LIO와의 차이: nvmet은 SCSI가 아닌 NVMe 명령 집합/프로토콜을 사용

## Devices on top of "normal" block devices

- normal block device = 하드 디스크나 SSD 같은, 손으로 만질 수 있는 진짜 부품
- 리눅스는 그 위에 소프트웨어로 가짜 디스크를 만들어서 올릴 수 있음 → 위 계층은 진짜 디스크와 똑같이 취급함
- 블록 디바이스가 지켜야 할 약속 = "섹터 N부터 M바이트를 읽고 써라" → 이 계약만 지키면 뒤에서 무엇을 하든 위 계층은 알 수 없음

**기억할 점**

1. 아무리 쌓아도 거의 느려지지 않음
2. 스케줄링 기능이 없음 → 위에서 받은 bio를 아래로 넘겨주기만 함

### device mapper (dm)

- 프레임워크
- 특정 기능을 하는 것이 아니라 규칙을 꽂을 수 있는 자리를 제공하고, 규칙 자체는 유저스페이스가 정함

#### Production use

- 스토리지를 더 좋게 만듦: 속도, 안전성, 크기, 암호화, 유연성 측면에서 (ex. dm-crypt, dm-cache, dm-thin)

#### Debugging use

- 스토리지를 일부러 더 나쁘게 만듦(재현 가능하게) → 지연이나 에러를 주입해서 개발자가 파일시스템 복구 기능을 다듬기 쉽게 해줌 (ex. dm-delay, dm-error, dm-flakey)
- 테스트 용도

### MD

- 여러 디스크를 하나로 보이게 함 (소프트웨어 RAID)
    - RAID: 성능 및 안전성을 위해 여러 개의 디스크를 하나의 볼륨으로 묶는 구성 방법
- 용량을 합치거나, 이중화하거나, 패리티로 절충함
    - ex) 디스크 두 개에 똑같이 저장해서 하나가 고장나도 안전하게 함
- 각 멤버 디스크에 superblock을 씀

### DRBD

- 이중화 대상이 옆 슬롯의 디스크가 아니라 다른 서버
- 옆에 있는 다른 컴퓨터에 실시간으로 복사
- 공유 스토리지 장비 없이 HA 클러스터를 만드는 수단

### bcache

- 계층화(tiering)를 담당
- 빠르고 작은 SSD를 느리고 큰 HDD 앞에 세움
- 페이지 캐시가 RAM에서 하는 일을 SSD에서 하는 것 → 빠른 SSD를 "심부름꾼"으로 써서 속도를 올림

## Block I/O Layer

### 블록 장치 vs 캐릭터 장치

**블록 장치**

- 고정된 크기의 데이터 덩어리(블록)에 임의 접근하는 하드웨어 장치
- ex) 하드 디스크, 플로피 드라이브 등
- 파일시스템을 통해 마운트할 수 있음

**캐릭터 장치**

- 연속적인 데이터 흐름을 한 바이트씩 순서대로 접근하는 장치
- ex) 키보드, 시리얼 포트 등

### 블록 장치 구조

- **섹터**: 접근 가능한 가장 작은 단위
    - 섹터 크기 = 장치의 물리적인 속성
    - 여러 섹터에 동시에 접근할 수는 있지만, 섹터보다 작은 단위로 동작하는 장치는 없음
- **블록**: 소프트웨어(파일시스템) 측면의 추상화 단위
    - 파일시스템은 블록의 배수 단위로만 접근할 수 있음

### 버퍼와 버퍼 헤드

- 블록을 읽은 후나 쓰기를 준비할 때처럼 블록이 메모리상에 존재할 때, 블록은 버퍼에 저장됨
- 각 버퍼는 하나의 블록에 대응 = 디스크상의 블록을 메모리상에 표현하는 객체
- 메모리 한 페이지에는 하나 이상의 블록이 들어갈 수 있음
- **버퍼 헤드**: 버퍼가 어느 블록 장치의 어떤 블록에 해당하는지 등 제어 정보를 가진 서술자
    - 커널이 버퍼를 다루는 데 필요한 모든 정보가 들어있음
    - 디스크상의 블록과 메모리상의 물리 버퍼의 연결 관계를 나타냄
- 2.6 커널 이전에는 버퍼 헤드가 커널의 입출력 단위였지만 비효율적이었음 → bio 구조체 도입

### bio 구조체

```c
struct bio {
    struct block_device *bi_bdev;      // 대상 디바이스 -> 어느 블록 디바이스인지
    blk_opf_t            bi_opf;       // 오퍼레이션 + 플래그
    struct bvec_iter     bi_iter;      // 어디부터, 얼마나
    struct bio_vec      *bi_io_vec;    // 메모리 쪽 조각들
    unsigned short       bi_vcnt;      // bvec 개수
    ...
};
```

- 커널 내부에서 블록 입출력을 전달하는 기본 단위
- `linux/bio.h`에 정의되어 있음
- 현재 진행 중인 블록 입출력 동작을 세그먼트 리스트로 표현
    - 세그먼트 = 메모리상에 연속된 버퍼 모음
    - 개별 버퍼는 메모리상에 연속되지 않아도 됨
- 버퍼 모음을 사용하기 때문에, 커널은 메모리 여러 곳에 흩어진 버퍼의 블록 입출력도 한 번에 처리할 수 있음
    - 벡터 입출력 = 분산-수집(scatter-gather) 입출력

#### bvec_iter

```c
struct bvec_iter {
    sector_t     bi_sector;    // 시작 섹터 (항상 512바이트 단위)
    unsigned int bi_size;      // 남은 바이트 수
    unsigned int bi_idx;       // 현재 bvec 인덱스
    unsigned int bi_bvec_done; // 현재 bvec에서 처리한 바이트
};
```

- 디스크 쪽 위치를 나타냄
- 따로 나눈 이유: 위치 정보를 별도 구조체로 두면 bvec 배열을 복사하지 않고도 bio를 쪼갤 수 있음
    - `bio_split()`은 원본의 bvec 배열을 그대로 공유한 채 두 개의 iterator만 다르게 세팅함
    - 리매핑 = `bi_bdev`와 `bi_iter.bi_sector` 필드를 고쳐 쓰는 것

#### bio_vec

```c
struct bio_vec {
    struct page *bv_page;
    unsigned int bv_len;
    unsigned int bv_offset;
};
```

- 디스크 쪽은 연속된 섹터 범위 하나지만, 메모리 쪽은 흩어진 페이지 여럿일 수 있음
- bio 1개 = scatter-gather 리스트
- 드라이버가 request를 하드웨어 명령으로 바꿀 때 bvec 리스트를 DMA 스캐터 리스트로 매핑함

#### 그 외 주요 필드

```c
bio_end_io_t *bi_end_io;      // 완료 콜백
void         *bi_private;     // 콜백이 쓸 데이터
blk_status_t  bi_status;      // 완료 결과
atomic_t      __bi_remaining; // 미완료 자식 bio 수
struct blkcg_gq *bi_blkg;     // cgroup 소속
struct bio    *bi_next;       // request의 bio 리스트 연결
```

### 버퍼 헤드 vs bio 구조체

- **bio**: 입출력 작업을 표현 → 작업 대상에 하나 이상의 메모리 페이지가 들어있을 수 있음
    - 연속되지 않는 메모리도 표현할 수 있고, 입출력 작업을 불필요하게 분할하지 않음
- **버퍼 헤드**: 하나의 버퍼를 표현 → 디스크상의 한 블록을 나타냄
    - 단일 페이지의 단일 디스크 블록에 해당하므로, 입출력 요청을 블록 크기 단위로 쪼갰다가 다시 조합하는 불필요한 작업이 생길 수 있음

### blk-mq

- 블록 다중 큐(multi-queue)
- 흐름: SW staging queue → I/O 스케줄러 → HW dispatch queue
- I/O 스케줄러는 blk-mq 안에서 동작함 (스케줄러의 입력은 blk-mq가 관리)

### 요청 큐

- 블록 장치는 대기 중인 블록 입출력 요청을 요청 큐에 저장
- `linux/blkdev.h`에 정의된 `request_queue` 구조체로 표현
- 요청 큐에는 입출력 요청의 이중 연결 리스트와 관련 제어 정보가 들어있음
- 큐에 내용이 있으면 블록 장치 드라이버는 큐의 앞부분에서 요청을 꺼내 블록 장치에 전달
- 큐의 각 항목은 하나의 입출력 요청
    - 각 요청은 연속된 여러 블록으로 구성될 수 있으므로 하나 이상의 bio 구조체를 가짐

### 입출력 스케줄러

- 요청이 발생한 순서 그대로 블록 장치에 전달하면 성능이 좋지 않음
- 커널은 성능 개선을 위해 병합과 정렬을 수행 → 이 역할을 담당하는 서브시스템이 입출력 스케줄러
- 대기 중인 여러 블록 입출력 요청에 대해 블록 장치를 가상화함
- 요청 큐를 관리 = 큐에 들어 있는 요청의 순서와, 각 요청을 언제 장치로 보낼지를 결정
    - 전체 성능을 위해 일부 요청을 불공정하게 처리할 수 있음

#### 병합

- 둘 이상의 요청을 하나로 합치는 것
- 디스크의 인접 섹터를 읽는 요청이 이미 큐에 있다면 두 요청을 인접 섹터에 대한 하나의 요청으로 병합 → 추가적인 탐색 시간 없이 여러 요청을 처리할 수 있음

#### 정렬

- 큐 전체를 섹터 순서로 정렬해, 요청 처리가 디스크의 섹터를 따라 순차적으로 일어나게 함
    - 디스크 헤드의 이동 방향을 일정하게 유지해 전체 탐색 시간을 최소화하는 것이 목적

#### mq-deadline

- 두 개의 rb-tree + 두 개의 FIFO 리스트 (read, write 각각 하나씩)
- 요청을 섹터 순 rb-tree와 도착 순 FIFO 리스트에 동시에 매달아 둠
- 평소엔 트리를 따라 섹터 순서대로 `fifo_batch`개씩 처리해 헤드 이동을 줄임 (기본 16개)
- FIFO 맨 앞 요청의 기한이 만료되면 그쪽으로 방향을 틀어 starvation을 막음
- HDD나 SATA처럼 하드웨어 큐가 하나인 장치에선 기본값이지만, 고성능 NVMe에선 병목이 됨

#### kyber

- 정렬/공평성은 관리하지 않음
- 요청을 종류별로 나눔 → 읽기, 동기 쓰기, 비동기 쓰기
- 각 큐에 토큰을 정해진 개수만 둠
    - 요청 하나가 장치로 내려가려면 토큰을 하나 가져가야 하고, 완료되면 반납
    - 토큰이 다 나가 있으면 그 종류의 요청은 대기
    - 토큰 개수 = 장치에 동시에 들어가 있을 수 있는 요청 수
- 완료 시간을 재면서 토큰 수를 조절
    - 읽기가 목표 시간보다 오래 걸림 → 장치에 요청이 너무 많음 → 토큰을 줄임
    - 읽기가 목표보다 빨리 끝남 → 여유가 있음 → 토큰을 늘려 처리량 회복

#### BFQ (Budget Fair Queueing)

- 프로세스마다 큐를 따로 만들고, 돌아가면서 처리
- 시간이 아닌 섹터 수(= 실제 작업량)를 기준으로 budget을 나누어 줌
- 가중치 지정 가능
- **weight raising**: 한동안 조용하다가 갑자기 디스크를 읽기 시작한 프로세스의 가중치를 일시적으로 크게 올려줌
- **idling**: 어떤 프로세스가 파일을 순서대로 읽는 중이면, 다음 요청이 곧 올 것을 예상하고 일부러 기다림 → 총 처리량은 손해보더라도 개별 프로세스의 연속 읽기 속도를 지켜줌
- 요청 하나마다 판단을 해야 하므로 NVMe에서는 BFQ 자체가 병목이 됨 → 장치가 스케줄러보다 느린 HDD, eMMC 등에서 사용

## SCSI / NVMe

### SCSI

- SCSI(Small Computer System Interface): 컴퓨터와 하드디스크, 스캐너 등 주변기기를 연결해 데이터를 전송하기 위한 표준 규격

| 계층 | 역할 |
|---|---|
| SCSI upper level drivers | 디스크 / CD / 테이프인지 구분 (ex. `/dev/sd*`, `/dev/sr*`) |
| SCSI mid layer | 모든 SCSI 기기가 공통으로 쓰는 규칙을 모아둠 |
| SCSI low level drivers | 칩이나 카드 종류에 따른 드라이버들 (ex. ahci, mpt3_sas) |
| Transport classes | 명령이 어떤 전송 방식(케이블)으로 가는지에 대한 정보 제공 |

### NVMe

- SCSI와 층 개수가 다른 이유: SSD만을 위해 설계했기 때문에 upper level driver가 하던 역할이 필요 없음
    - 층이 더 적기 때문에 NVMe가 더 빠를 수 있음

| 계층 | 역할 |
|---|---|
| NVMe Layer | 디바이스 노드를 만들어내는 계층(전송 방식과 무관한 공통 부분), request를 NVMe 명령으로 번역 |
| NVMe transport drivers | 명령이 어디로 가는지 정함 (ex. nvme-pci, nvme-tcp, nvme-rdma) |

## 기타

### MTD (Memory Technology Device)

- raw flash에서 사용하는 경로 → raw flash 장치를 관리하는 역할

### Request-based dm targets

- 같은 저장장치로 가는 경로가 여러 개일 때, 어느 경로로 보낼지 정함 (ex. dm-multipath)

## Physical devices

- 실제 하드웨어 (ATA 컨트롤러, HBA, PCIe NVMe, Raw Flash 등)

## 왜 커널이 오버헤드인가

커널 경로에서는 4KB 하나를 읽는 데도 아래 상자들을 전부 지나감 → 상자마다 자료구조 할당, 함수 포인터 간접 호출, 락, 캐시 미스 등이 붙음

```text
Application → syscall → VFS → 파일시스템(ext4/btrfs/…) → page cache
→ BIO → (device mapper / MD / DRBD … 여러 번 왕복)
→ blk-mq (SW staging queue → I/O scheduler → HW dispatch queue)
→ request → 디바이스 드라이버 → 하드웨어 → 인터럽트 → 완료 통보
```

- 스레드가 I/O를 시작하면 wait 상태로 들어갔다가 완료 시 깨어남 → I/O마다 유저 ↔ 커널 모드 전환 + 스케줄러 개입 + 완료 인터럽트가 발생
- VFS 자체의 추상화(inode/dentry/file/superblock)로 인해 조회 비용이 생김
- 기본 경로는 page cache를 거치므로 유저 버퍼 ↔ 페이지 캐시 간 메모리 복사, 페이지 관리, writeback이 생김 (direct I/O 옵션으로 우회 가능)
- ext4나 btrfs 같은 파일시스템에서 안정성(저널링 등)을 위한 쓰기 증폭이 생김
- stackable 구조이기 때문에 여러 번 왕복해야 하는 경우가 생길 수 있음
- blk-mq에서 request 생성, 스케줄러 재정렬, 큐 디스패치 등을 수행하면서 오버헤드가 발생할 수 있음

### 기존에는 문제가 아니었는데 지금은 왜?

- HDD 시절에는 seek time이 밀리초 단위 → 커널 소프트웨어 경로는 마이크로초 단위로 전체의 1% 미만이라 아무도 신경 쓰지 않았음
- 그런데 Flash 시대가 오면서 디바이스가 빨라져, 단일 큐 + 전역 락 구조가 병목이 되었음
- 커널이 스스로 만든 우회로들이 그 증거
    - blk-mq를 건너뛰고 드라이버에 BIO를 직접 제출 (BIO based drivers) = request 계층 비용 생략
    - io_uring / aio = synchronous 대기와 context switching 제거
    - SPDK = 커널을 통째로 우회
