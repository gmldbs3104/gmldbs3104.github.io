---
title: "[Unity 스터디] 1주차"
date: 2025-05-04 12:05:51 +0900
categories: [study]
tags: ["Unity 스터디", "Vector클래스", "메서드", "배열", "변수", "유니티 화면 구성", "제어문", "클래스"]
paper_review: false
summary: "Unity 화면 구성과 C# 스크립트 기초를 알아보자"
---

#### 유니티 설치하기
[유니티 공식 홈페이지](https://unity.com/kr)에서 운영체제에 맞는 버전을 다운받기

### 유니티 화면 구성 살펴보기

Scene 뷰
- 게임 세상을 편집하는 공간
- 오브젝트를 놓고 움직이고/회전하고/배치하는 공간

* 오브젝트: 캐릭터, 배경, 빛 등 게임을 구성하는 요소

Game 뷰
- 실제 게임 화면이 어떻게 보이는지 미리 보는 창(카메라 시점으로)

Hierarchy 창
- 게임 안에 있는 오브젝트 목록
- 폴더처럼 구조를 볼 수 있음

Project 창
- 만든 파일이 저장된 공간
- 모델, 이미지, 스크립트, 오디오 파일 등이 저장됨

Inspector 창
- 선택한 오브젝트의 속성을 수정하는 곳
- 크기, 색, 스크립트 연결 등

### C# 스크립트 기초
유니티에서는 게임 오브젝터에 C# 스크립트를 붙여서/연결해서 게임 안에서 행동할 수 있게 함

**스크립트 만드는 법**
1. Project 창에서 Assets 폴더 오른쪽 클릭 -> Create -> C# Script 클릭
2. 스크립트 이름 입력
3. 만든 스크립트 더블클릭하면 코드 에디터가 열림(VS Code 등)

**주의 사항**
- 스크립트 이름과 클래스 이름은 반드시 같아야 함
```
// 스크립트 파일 이름: PlayerMove.cs

public class PlayerMove : MonoBehaviour
{
    // 클래스 이름도 PlayerMove여야 함!
}
```
- 스크립트 이름을 지을 때 공백, 한글, 특수문자, 숫자 시작은 불가능
- MonoBehaviour를 상속해야만 게임 오브젝트에 붙일 수 있음
	- MonoBehaviour란 Unity가 제공하는 기본클래스 -> Start(), Update() 같은 Unity 생명주기 메서드를 사용하려면 상속 필수 
- 스크립트 수정 후 저장을 하지 않으면 Unity에서 적용되지 않음 주의 -> ctrl + s 하면 Unity로 돌아갔을 때 자동으로 컴파일 됨
- C# 문법에 에러가 있으면 Unity에서 실행되지 않음
- C#은 대소문자를 엄격하게 구분하는 언어
- 스크립트를 Unity 프로젝트 내의 Assets 폴더 안에 있지 않으면 Unity가 인식하지 못함
- 스크립트를 만들어도 Hierarchy 창에서 GameObject에 붙여줘야 작동함
- 스크립트 삭제시에는 해당 오브젝트를 먼저 제거하고 스크립트 삭제하는 것 추천

### 변수 사용하기
**변수 선언 방법**
```
[접근제한자] [자료형] [변수이름] = [초기값];
```
**자주 쓰는 변수 형태**

| 자료형          | 예시                                    | 설명               |
| ------------ | ------------------------------------- | ---------------- |
| `int`        | `int hp = 100;`                       | 정수 (체력, 점수 등)    |
| `float`      | `float speed = 5.5f;`                 | 소수점 (이동속도 등)     |
| `string`     | `string name = "Player";`             | 글자 (이름 등)        |
| `bool`       | `bool isJumping = false;`             | 참 / 거짓 상태        |
| `Vector3`    | `Vector3 pos = new Vector3(1, 0, 0);` | 위치, 방향           |
| `GameObject` | `GameObject enemy;`                   | 유니티 오브젝트 참조      |
| `Transform`  | `Transform playerTransform;`          | 오브젝트 위치/회전/크기 정보 |


ex) 
```
public int score = 0;         // 정수형
private float speed = 3.5f;   // 실수형 (f 필수!)
string playerName = "Hero";   // 문자열
bool isDead = false;          // 참/거짓
```

**접근제한자**

| 접근자       | 의미                             | 사용 위치       |
| --------- | ------------------------------ | ----------- |
| `public`  | 다른 스크립트나 Inspector에서 접근 가능 | 변수, 함수, 클래스 |
| `private` | 자기 클래스 안에서만 사용 가능          | 보통 내부 값에 사용 |

- public으로 하면 Inspector 창에서 직접 수정 가능함

**변수 이름 작성 규칙**
- 영어 소문자로 시작
- 단어 구분은 카멜표기법으로 ex) moveSpeed
- 길어지더라도 의미를 지닌 이름으로 작성하기

**주의사항**
- float는 반드시 f 붙이기
```
float speed = 5.0f; // O
float speed = 5.0;  //  에러 (double 타입이라 float에 못 넣음)
```
- 변수를 초기화 하지 않으면 에러 발생할 수 있음 
- Unity Inspector에서 값을 바꾸면 코드의 초기값은 무시됨 -> 코드에서 초기값을 주더라도 Inspector에서 바꾼 값이 우선임
- 변수는 가능한 한 private로 설정하고, 정말 필요한 것만 public으로 하는 것이 좋음
- 변수를 Inspector 창에서 보려면 SerializeField를 사용할 수 있음
```
[SerializeField] private int hp = 100; 
// private이지만 Inspector에 표시 가능함
```

Debug.Log()를 사용해서 콘솔에 메세지를 출력하면 변수 값 확인할 때 유용함

### 제어문 사용하기
**제어문 종류**

| 제어문 종류                    | 설명               |
| ------------------------- | ---------------- |
| `if`, `else`, `else if`   | 조건에 따라 실행할 코드 분기 |
| `switch`                  | 여러 조건 중 하나를 선택   |
| `for`, `while`, `foreach` | 코드 반복 실행         |

**foreach문**
- 배열이나 리스트 같은 모아져있는 데이터를 순회
ex)
```
string[] items = { "검", "방패", "포션" };

foreach (string item in items)
{
    Debug.Log("아이템: " + item);
}
```

- 나머지는 c언어와 동일

### 배열 사용하기
**배열 선언 방법**
```
[자료형][] [배열이름] = new [자료형][크기];

```
값에 접근하려면 index 형태로 0부터 시작하기

**오브젝트 배열***
- Unity에서만 존재
```
public GameObject[] enemies; // 여러 적 오브젝트를 Inspector에서 할당

```

**배열 관련 속성**

| 속성        | 설명            | 예시                 |
| --------- | ------------- | ------------------ |
| `.Length` | 배열의 크기(요소 개수) | `items.Length` → 3 |
| `[index]` | 인덱스로 값 접근     | `items[0]`         |

**주의사항**
- 인덱스 범위 오류 주의하기
- 배열은 생성할 때 크기가 고정되므로 크기를 자유롭게 바꾸려면 List를 사용해야 함
- foreach 안에서는 값 변경이 불가능 하므로 값을 바꾸려면 for 문을 사용해야 함


### 메서드
특정 기능을 수행하는 함수

**기본 구조**
```
[반환형] [메서드이름]([매개변수])
{
    // 실행할 코드
    return [값]; // 반환형이 void일 땐 return 생략 가능
}

```

ex)
```
int Add(int a, int b)
{
    return a + b;
}
```

호출 방법
```
int result = Add(3, 5); // result는 8
```

**Unity 내장 메서드**

| 메서드 이름             | 언제 실행되는가        |
| ------------------ | --------------- |
| `Start()`          | 게임이 시작할 때 1회 실행 |
| `Update()`         | 매 프레임마다 자동 실행   |
| `OnTriggerEnter()` | 충돌 이벤트 발생 시 실행  |


매개변수: 메서드가 실행될 때 외부로부터 전달받는 값
반환값: 메서드 실행 후 결과값을 돌려주는 것

**주의사항**
- 매서드 내부에 있는 변수는 해당 메서드에서만 사용 가능
- return은 반환형이 있을 때 반드시 필요
- void는 반환값이 없다는 뜻

### 클래스 
변수(데이터)와 메서드(기능)을 묶어 하나의 설계도처럼 만든 코드 덩어리
- 게임에서는 플레이어, 몬스터, 무기 등 무언가를 표현하는 단위로 자주 사용함

**기본 구조**
```
class 클래스이름
{
    // 변수(속성)
    // 메서드(기능)
}
```

**내부 구성**
ex)
```
public class Enemy : MonoBehaviour
{
    public string enemyName = "고블린"; // 변수
    public int hp = 50;

    void Start() // 메서드
    {
        Debug.Log(enemyName + "이(가) 생성되었습니다.");
        TakeDamage(10);
    }

    void TakeDamage(int damage) // 메서드
    {
        hp -= damage;
        Debug.Log("남은 체력: " + hp);
    }
}

```
### 상속
기존 클래스의 기능을 자식 클래스가 물려받는 것 -> 코드 중복 줄임, 공통 기능 하나로 통합 가능, 확장&재사용 하기에 용이
```
class 자식클래스이름 : 부모클래스이름
{
    // 부모의 멤버 사용 가능
    // 자식만의 기능도 추가 가능
}
```
ex)
부모 클래스: Character.cs
```
public class Character : MonoBehaviour
{
    public string charName;
    public int hp = 100;

    public void TakeDamage(int damage)
    {
        hp -= damage;
        Debug.Log(charName + "이(가) " + damage + " 피해를 입음. 남은 체력: " + hp);
    }
}
```

자식 클래스: Player.cs
```
public class Player : Character
{
    void Start()
    {
        charName = "용사";
        TakeDamage(20); // 부모의 메서드 사용
    }
}
```
**메서드 오버라이딩(재정의)**
자식 클래스가 부모 클래스의 메서드를 자기 식으로 바꾸는 것
부모 메서드: virtual, 자식 메서드: override
```
public class Character
{
    public virtual void Die()
    {
        Debug.Log("캐릭터 사망");
    }
}

public class Enemy : Character
{
    public override void Die()
    {
        Debug.Log("적이 쓰러졌다!");
    }
}
```
출력:
```
Enemy e = new Enemy();
e.Die(); // "적이 쓰러졌다!" 출력됨

```
**주의사항**
- MonoBehaviour 상속한 클래스는 new 키워드로 생성하면 안됨 (ex. new Player() 안됨)
- 부모의 private 변수는 자식이 접근할 수 없음 -> protected나 public으로 선언된 것은 접근 가능
- override할 때 부모 메서드에 virtual 붙이는 것 잊지 말기
- 다중 상속은 불가능 (interface는 예외)

### Vector 클래스 
게임 오브젝트의 위치, 속도, 회전 등을 표현할 때 사용

| 타입        | 설명               | 사용 예시           |
| --------- | ---------------- | --------------- |
| `Vector2` | 2D 게임용 (x, y)    | UI 위치, 2D 이동    |
| `Vector3` | 3D 게임용 (x, y, z) | 3D 위치, 이동, 회전 등 |

**기본 구조**
```
Vector3 변수명 = new Vector3(x값, y값, z값);

```
**자주 쓰는 연산**

| 연산  | 설명          | 예시            |
| --- | ----------- | ------------- |
| 덧셈  | 방향이나 위치 더하기 | `a + b`       |
| 뺄셈  | 위치 차이 구하기   | `a - b`       |
| 곱셈  | 속도 적용       | `dir * speed` |
| 나눗셈 | 비율 계산       | `v / 2f`      |

ex) 
- 위치 이동
```
void Update()
{
    transform.position += new Vector3(1f, 0f, 0f) * Time.deltaTime;
}
```
- 두 지점 사이 거리 계산
```
float distance = Vector3.Distance(pos1, pos2);

```
- 방향 벡터 구하기(정규화)
```
Vector3 dir = (target.position - transform.position).normalized;
```

**자주 쓰는 Vector3 메서드**

| 속성/메서드            | 설명           | 예시        |
| ----------------- | ------------ | --------- |
| `Vector3.zero`    | (0, 0, 0)    | 기본 위치 초기화 |
| `Vector3.one`     | (1, 1, 1)    | 모든 축이 1   |
| `Vector3.up`      | (0, 1, 0)    | 위 방향      |
| `Vector3.down`    | (0, -1, 0)   | 아래 방향     |
| `Vector3.forward` | (0, 0, 1)    | 앞 방향 (z+) |
| `Vector3.back`    | (0, 0, -1)   | 뒤 방향 (z-) |
| `.normalized`     | 길이를 1로 만든 벡터 | 방향 계산에 사용 |
| `.magnitude`      | 길이 (크기)      | 속도, 거리 측정 |

**Vector2 vs Vector3**

| 항목    | Vector2   | Vector3 |
| ----- | --------- | ------- |
| 축     | x, y      | x, y, z |
| 주로 사용 | 2D 게임, UI | 3D 게임   |
| 메서드   | 거의 동일     | 동일      |

**주의사항**
- normalize는 길이 1인 벡터 -> 방향만 나타냄
- * Time.deltaTime을 곱하지 않으면 프레임마다 속도가 달라짐
- =을 할당하면 복사됨(원본에는 영향 없음)
- Vector3.Distance(a, b)는 절대값 거리만 구함

**자주 쓰이는 Vector 응용 메서드**
1. Vector3.Lerp(a, b, t) : a에서 b로 t만큼 부드럽게 보간 (선형 보간, Linear Interpolation)
* a: 시작 위치, b: 목표 위치, t: 0.0f ~ 1.0f 사이의 보간 정도 (0이면 시작, 1이면 도착)

2. Vector3.MoveTowards(current, target, maxDistanceDelta) : 현재 위치에서 목표까지 일정 속도로 이동
* current: 현재 위치, target: 목표 위치, maxDistanceDelta: 한 프레임에 이동할 최대 거리

3. Vector3.SmoothDamp(current, target, ref velocity, smoothTime) : 가속/감속이 자연스럽게 일어나는 이동 (부드러운 물리감)
* ref velocity: 내부적으로 현재 속도 저장, smoothTime: 감속에 걸리는 시간

4. Transform.LookAt(target) : 지정한 오브젝트를 향하도록 회전
* 적이 플레이어를 바라보게 만들 때 자주 사용

5. Quaternion.LookRotation(Vector3 direction) : 방향 벡터를 회전으로 바꿈 (회전 방향 설정)
* transform.LookAt()과 비슷하지만 수동으로 회전할 때 사용

6. Vector3.Angle(from, to) : 두 벡터 사이의 각도 반환 (도 단위)
* 방향 체크, 시야각 판정 등에 사용

7. Vector3.Reflect(vector, normal) : 입사 벡터를 법선 기준으로 반사시킴
* 공 튕김, 반사 효과 구현에 유용

8. Vector3.Cross(a, b) : 두 벡터의 외적 계산 (수직 방향)
* 수직 방향 구할 때 사용 (예: 오른쪽 방향 구하기)
