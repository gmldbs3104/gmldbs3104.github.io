---
title: "[Linux] Ubuntu 설정과 명령어 정리"
date: 2026-10-14
categories: [study]
tags: [Linux, Ubuntu, Vim, tmux]
paper_review: false
summary: "자주 쓰는 리눅스 명령어 모음"
---

새 Ubuntu 환경을 세팅하면서 자주 쓰는 설정과 명령어를 정리했습니다.

## 리눅스 터미널

- `ctrl + insert`: 복사
- `ctrl + shift + insert`: 붙여넣기
- `chmod`: 파일 권한(실행 권한 등) 변경
- `neofetch`: 하드웨어 스펙 보기
- `free -h`: 메모리 상태 확인

## Vim

### 설치

```bash
sudo apt update
sudo apt install vim
```

### 설정

```bash
vim ~/.vimrc
```

```vim
"" --- 1. 화면 표시 설정 ---
set number               " 왼쪽에 줄 번호 표시
set cursorline           " 현재 커서 줄 강조
set showmatch            " 괄호 짝 찾기 기능
syntax on                " 코드 문법 강조 활성화

"" --- 2. 들여쓰기 (코딩 표준 세팅) ---
set autoindent           " 자동 들여쓰기
set tabstop=4            " Tab을 4칸으로 설정
set shiftwidth=4         " 자동 들여쓰기 시 4칸 이동
set expandtab            " Tab을 공백(Space)으로 변환 (협업 필수)

"" --- 3. 검색 설정 ---
set incsearch            " 입력하는 동안 실시간 검색
set hlsearch             " 검색어 강조 표시
set ignorecase           " 검색 시 대소문자 구분 안 함
set smartcase            " 대문자가 포함되면 대소문자 구분 (ignorecase와 조합)

"" --- 4. 편의 기능 ---
set mouse=a                      " 마우스 사용 가능
set backspace=indent,eol,start   " 백스페이스 정상 동작 (모든 환경 호환)
set wildmenu                     " 명령어 자동완성 시 메뉴 표시
set autoread                     " 파일이 외부에서 변경되면 자동으로 다시 읽기
set clipboard=unnamedplus        " 시스템 클립보드와 연동 (복사/붙여넣기 공유)

"" --- 5. 백업/스왑 파일 정리 ---
set nobackup             " 백업 파일(~) 생성 안 함
set noswapfile           " 스왑 파일(.swp) 생성 안 함
set nowritebackup

"" --- 6. 상태줄 ---
set laststatus=2         " 상태줄 항상 표시
set ruler                " 커서 위치(줄, 칸) 표시
```

root 계정에서도 같은 설정을 쓰려면 복사해두기

```bash
sudo cp ~/.vimrc /root/
```

> `~/`는 현재 사용자의 홈 디렉토리(`/home/heeyun`)를 의미

### 조작법

- `shift + 8` (`*`): 커서 위치 단어 검색 (다음은 `n`, 이전은 `shift + n`)
- `shift + v`: 줄 단위 선택
    - 선택 후 `=`: 자동 줄맞춤
- 복사 & 붙여넣기: `v`로 선택 → `y`로 복사 → `p`로 붙여넣기

## tmux

### 설치

```bash
sudo apt update
sudo apt install tmux

# 설치 확인
tmux -V
```

### 설정

```bash
vim ~/.tmux.conf
```

```bash
# ===== 기본 설정 =====

# 마우스 사용 가능하게 (스크롤, 패널 선택 등)
set -g mouse on

# 색상 제대로 표시 (256색)
set -g default-terminal "screen-256color"

# 트루컬러 지원 (최신 터미널이면 색이 더 정확하게 표시됨)
set -ag terminal-overrides ",xterm-256color:RGB"

# 윈도우/패널 번호를 1부터 시작 (0부터는 불편함)
set -g base-index 1
setw -g pane-base-index 1

# 윈도우 닫혀도 번호 자동 정렬
set -g renumber-windows on

# 히스토리(스크롤백) 줄 수 늘리기
set -g history-limit 20000

# 설정 파일 다시 불러오기 (prefix + r)
bind r source-file ~/.tmux.conf \; display "설정 다시 불러옴!"

# esc 키 반응속도 개선 (vim 사용 시 필수)
set -sg escape-time 0

# ===== 패널 분할 키 (더 직관적으로) =====
# | 로 세로 분할, - 로 가로 분할
bind | split-window -h
bind - split-window -v

# 새 패널/윈도우를 현재 디렉토리에서 열기
bind '"' split-window -v -c "#{pane_current_path}"
bind % split-window -h -c "#{pane_current_path}"
bind c new-window -c "#{pane_current_path}"

# ===== 패널 이동 (Vim 스타일: h j k l) =====
bind h select-pane -L
bind j select-pane -D
bind k select-pane -U
bind l select-pane -R

# ===== 패널 크기 조절 (Vim 스타일, 반복 가능) =====
bind -r H resize-pane -L 5
bind -r J resize-pane -D 5
bind -r K resize-pane -U 5
bind -r L resize-pane -R 5

# ===== 복사 모드 Vim 스타일로 =====
setw -g mode-keys vi
bind -T copy-mode-vi v send -X begin-selection
bind -T copy-mode-vi y send -X copy-selection-and-cancel

# 다른 창에서 활동 있으면 알림
setw -g monitor-activity on
set -g visual-activity on

# ===== 상태바 꾸미기 (간단 버전) =====
set -g status-bg black
set -g status-fg white
set -g status-left "#[fg=green]Session: #S "
set -g status-right "%Y-%m-%d %H:%M"
```

### 조작법

모든 단축키는 prefix(`ctrl + b`)를 먼저 누른 뒤 입력

- 가로 분할(위/아래): `shift + "` (위 설정에서는 `-`도 가능)
- 세로 분할(좌/우): `shift + %` (위 설정에서는 `|`도 가능)
- 끝내기: `exit`

## neofetch

- 컴퓨터 스펙을 확인하는 명령어

```bash
# 설치
sudo apt update
sudo apt install neofetch

# 확인
neofetch
```

## fish shell

- 터미널에서 명령어 자동완성 지원

```bash
# 설치
sudo apt update
sudo apt install fish

# 실행
fish

# 나가기
exit
```

## Claude Code

```bash
# 설치
curl -fsSL https://claude.ai/install.sh | bash

# 경로 추가
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc

# 확인
claude --version

# 실행
claude
```

## 시스템 모니터링

### iostat

- 디스크 I/O 상태 확인 (`sysstat` 패키지에 포함)

```bash
iostat -x -d /dev/nvme0n1p2
```

### htop

- 프로세스별 CPU/메모리 사용량 확인

```bash
htop
```

### dmesg

- `dmesg -w`: 새 커널 메시지를 계속 출력
- `dmesg -C`: 이전 메시지 삭제 (root 권한 필요)

## 캐시 삭제

**성능 측정 전에는 무조건 해야 함!**

```bash
sudo sh -c 'echo 3 > /proc/sys/vm/drop_caches'
```

## scp

- 파일을 원격으로 보낼 때 사용하는 명령어

```bash
# VM에서 호스트 컴퓨터로 (10.0.2.2 = QEMU 기본 네트워크에서 본 호스트 주소)
scp ./<파일 이름> heeyun@10.0.2.2:~/

# 호스트 컴퓨터에서 VM으로 (8080 → VM의 22번 포트로 포워딩)
scp -P 8080 ./<파일 이름> heeyun@localhost:~/
```

## FEMU VM 실행 스크립트

```bash
sudo FEMU_EXP_LOG=${FEMU_EXP_LOG} \
     FEMU_SECRET=${FEMU_SECRET} \
     FEMU_DUMP_LPN=${FEMU_DUMP_LPN} \
     ./qemu-system-x86_64 \
    -name "FEMU-BBSSD-VM" \
    -enable-kvm \
    -cpu host \
    -smp 4 \
    -m 4G \
    -device virtio-scsi-pci,id=scsi0 \
    -device scsi-hd,drive=hd0 \
    -drive file=$OSIMGF,if=none,aio=native,cache=none,format=qcow2,id=hd0 \
    ${FEMU_OPTIONS} \
    -net user,hostfwd=tcp::8080-:22 \
    -net nic,model=virtio \
    -nographic \
    -qmp unix:./qmp-sock,server,nowait 2>&1 | tee log
```

## 리눅스 커널 소스 받기

[리눅스 커널 GitHub](https://github.com/torvalds/linux)

전체 커널 히스토리가 필요한 경우

```bash
git clone https://github.com/torvalds/linux.git
```

특정 버전 커널만 필요한 경우 (e.g. v5.2)

```bash
git clone -b v5.2 --single-branch --depth 1 https://github.com/torvalds/linux.git
```

- `-b v5.2 --single-branch`: v5.2 태그 하나만 가져옴
- `--depth 1`: 커밋 히스토리를 최신 1개만 가져옴(shallow clone) → 전체 히스토리를 받지 않아 다운로드 용량과 시간이 크게 줄어듦

## ftrace

- 리눅스 커널에 내장된 트레이서로, 커널 함수 호출 흐름이나 이벤트를 추적할 때 사용
- 모든 작업은 tracefs 디렉토리에서 root 권한으로 진행
    - 경로: `/sys/kernel/tracing` (커널 4.1 이전은 `/sys/kernel/debug/tracing`)

```bash
sudo -i
cd /sys/kernel/tracing

# 마운트가 안 되어 있다면
mount -t tracefs nodev /sys/kernel/tracing
```

### 주요 파일

| 파일 | 역할 |
|---|---|
| `available_tracers` | 사용 가능한 트레이서 목록 |
| `current_tracer` | 사용할 트레이서 지정 (바꾸면 버퍼가 비워짐) |
| `tracing_on` | `1`이면 기록 시작, `0`이면 기록 중지 |
| `trace` | 기록된 결과 보기 (읽어도 내용이 지워지지 않음) |
| `trace_pipe` | 결과를 실시간 스트리밍 (읽은 내용은 소비됨) |
| `available_filter_functions` | 필터에 넣을 수 있는 함수 이름 목록 |
| `set_ftrace_filter` | 지정한 함수만 추적 |
| `set_ftrace_notrace` | 지정한 함수는 추적에서 제외 |
| `set_graph_function` | function_graph에서 지정한 함수와 그 하위 호출만 추적 |
| `set_ftrace_pid` | 지정한 PID만 추적 |

### function tracer

- 호출된 커널 함수를 순서대로 기록

```bash
echo function > current_tracer
echo 1 > tracing_on
# ... 측정할 작업 실행 ...
echo 0 > tracing_on
cat trace
```

### function_graph tracer

- 함수 진입/종료를 모두 기록해서 호출 관계를 트리 형태로 보여줌

```bash
echo schedule > set_graph_function   # 선택: 특정 함수 아래만 보기
echo function_graph > current_tracer
echo 3 > max_graph_depth             # 선택: 호출 깊이 제한
echo 1 > tracing_on
# ... 측정할 작업 실행 ...
echo 0 > tracing_on
cat trace
```

### 함수 필터링

```bash
grep ^tcp_ available_filter_functions   # 추적 가능한 함수 찾기
echo tcp_sendmsg > set_ftrace_filter    # 이 함수만 추적
echo 'tcp_*' >> set_ftrace_filter       # 와일드카드로 추가
echo > set_ftrace_filter                # 필터 초기화
echo $$ > set_ftrace_pid                # 현재 셸 PID만 추적
```

### 이벤트 추적

```bash
cat available_events                          # 이벤트 목록
echo 1 > events/sched/enable                  # sched 이벤트 전체 켜기
echo 1 > events/sched/sched_wakeup/enable     # 특정 이벤트만 켜기
echo 1 > events/enable                        # 모든 이벤트 켜기
```

### 버퍼 비우기

```bash
echo > trace
```

> 참고: [ftrace 공식 문서](https://docs.kernel.org/trace/ftrace.html)

## 소스 분석용 툴

### ctags

#### 설치

```bash
sudo apt install -y universal-ctags
```

#### 사용

1. 소스 루트에서 tags 파일 생성

    ```bash
    ctags -R
    ```

2. `~/.vimrc`에 tags 파일 위치 지정 (분석할 프로젝트에 맞게 주석(`"`)을 바꿔가며 사용)

    ```vim
    " set tags=/home/heeyun/linux/tags
    set tags=/home/heeyun/FEMU-cy/FEMU/tags
    ```

3. 조작법
    - `ctrl + ]`: 정의로 찾아가기
    - `ctrl + t`: 되돌아가기

### cscope

#### 설치

```bash
sudo apt install cscope
```

#### 기본 사용법

1. 대상 소스 파일 목록 생성 (둘 중 하나)

    ```bash
    find ./ -name '*.[cCsShH]' > cscope.files
    find . -name '*.c' -o -name '*.h' -o -name '*.S' > cscope.files
    ```

2. DB 빌드

    ```bash
    cscope -b -q -k
    ```

#### 조작법

- `tab`: 입력창 ↔ 결과 목록 이동
- 화살표: 질의 항목/결과 사이 이동
- `enter`: 해당 위치를 편집기로 열기
- `ctrl + d`: 종료
- `ctrl + r`: DB 재빌드
- `space` / `+`: 결과 다음 페이지
- `-`: 이전 페이지
