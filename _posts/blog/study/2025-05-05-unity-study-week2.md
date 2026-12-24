---
title: "[Unity 스터디] 2주차"
date: 2025-05-05 03:18:32 +0900
categories: [study]
tags: ["Unity 스터디", "GameObject", "Scene 구성", "Sprite 렌더링", "컴포넌트"]
paper_review: false
summary: "Unity 기본 구조에 대해 알아보자"
---

## GameObject
### Game object란?
Unity에서 모든 물체(오브젝트)를 나타내는 기본 클래스
-> 모든 캐릭터, 아이템, 배경 등은 GameObject로 구성됨
-> 트리 구조를 이루어서 부모 설정이 바뀌면 자식 설정도 바뀌게 됨
### 구조
Transform, Rigidbody, Collider, Renderer, Script +@
- 모든 GameObject는 Transform을 반드시 포함함(위치, 회전, 크기) 
-> 나머지 기능은 컴포넌트로 추가

### 생성/삭제
**생성**
1. Hierarchy 창에서 생성
- 빈 오브젝트 생성 -> 우클릭 -> Create Empty
- 미리 만들어둔 오브젝트를 끌어서 배치
2. 코드로 생성
```
GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
```

**삭제**
```
Destroy(gameObject); // 자기 자신 삭제
Destroy(otherObject); // 다른 오브젝트 삭제
```

### 코드 사용법
1. 오브젝트 찾기
```
GameObject go = GameObject.Find("Player"); // 이름으로 찾기
```
* 이름이 정확히 일치해야 함, 속도 느림 주의

2. 태그로 찾기
```
GameObject enemy = GameObject.FindWithTag("Enemy");
GameObject[] enemies = GameObject.FindGameObjectsWithTag("Enemy");
```
* 다수의 오브젝트 관리할 때 유용함

3. 자식/부모 찾기
```
Transform child = transform.Find("Weapon");
Transform parent = transform.parent;
```

### 자주 쓰는 함수 및 프로퍼티

| 메서드/속성                   | 설명           | 예시                             |
| ------------------------ | ------------ | ------------------------------ |
| `.transform`             | 위치/회전/크기 제어  | `transform.position = ...`     |
| `.SetActive(true/false)` | 오브젝트 활성/비활성화 | `gameObject.SetActive(false);` |
| `.tag`                   | 태그 지정/비교     | `if (tag == "Enemy")`          |
| `.name`                  | 이름 확인        | `gameObject.name = "Player"`   |
| `.AddComponent<T>()`     | 컴포넌트 추가      | `AddComponent<Rigidbody>()`    |
| `.GetComponent<T>()`     | 컴포넌트 가져오기    | `GetComponent<MeshRenderer>()` |

### 프리팹
자주 쓰는 GameObject를 저장해서 재사용하는 기능 (템플릿같은 형태)
**만드는 법**
1. Hierarchy에서 오브젝트를 Project 창으로 드래그
2. .prefab 파일이 생성됨 -> 템플릿이 생성된 것

**코드에서 사용하는 법**
```
public GameObject bulletPrefab;

void Shoot()
{
    Instantiate(bulletPrefab, transform.position, Quaternion.identity);
}

```
* Instatiate() 함수 사용

### SetActive vs enabled
- SetActive : 아예 존재하지 않는 것처럼 됨
- enabled : 오브젝트는 남아있음 but 일부 기능만 꺼지게 됨

| 항목                 | 설명                            | 예시                                         |
| ------------------ | ----------------------------- | ------------------------------------------ |
| `SetActive(false)` | 오브젝트 자체를 비활성화 (컴포넌트 포함 전부 중단) | `gameObject.SetActive(false)`              |
| `enabled = false`  | 특정 컴포넌트만 끔 (예: 스크립트, 렌더러 등)   | `GetComponent<Renderer>().enabled = false` |

### 오브젝트 풀링
자주 생성/파괴되는 오브젝트를 미리 만들어두고 재사용하는 기법
- Instatiate() + Destroy() 를 사용하는 것은 성능이 떨어짐 
-> 미리 만들어두고 SetActive(true/false)로 관리하는 것이 메모리 할당이나 해제 비용이 적어서 유리

### 충돌 처리
Collider + Rigidbody로 충돌 처리를 구현함
- Collider : 충돌 범위 정의
- Rigidbody : 물리 작용을 허용함 (중력, 힘, 이동 등)

### 주의사항
- GameObject.Find()는 느리므로 자주 호출 x
- 비활성화된 오브젝트는 Find()로 찾을 수 없음
- 이름이 중복되면 Find()는 첫 번째 것만 반환함
- **성능 향상 방법**
	- Update는 필요할 때만 실행하기
    - SetActive 반복 x
    - 물리 연산은 FixedUpdate 활용하기
    - 프리팹 구조는 최적화하기
    
### (헷갈렸던 부분)오브젝트 풀링 vs 프리팹
프리팹은 계속 새로 만들어서 쓰는 것, 풀링은 만든 것을 다시 쓰는 것
- 프리팹 없이 풀링하는 것은 불가능 함

| 항목        | 프리팹 (Prefab)                        | 오브젝트 풀링 (Object Pooling)          |
| --------- | ----------------------------------- | --------------------------------- |
| **정의**    | GameObject의 **설계도, 템플릿**            | GameObject를 **미리 만들어두고 재사용**하는 기술 |
| **역할**    | 어떤 GameObject를 만들지를 정의              | 오브젝트를 빠르게 만들고 효율적으로 관리            |
| **생성 방식** | `Instantiate(prefab)`로 **매번 새로 생성** | **초기에 여러 개 만들어두고 재사용**            |
| **장점**    | 게임 오브젝트를 쉽게 반복 제작 가능                | 성능 최적화 (메모리, 프레임 속도)              |
| **단점**    | 매번 `Instantiate/Destroy`는 성능 저하     | 구현이 조금 더 복잡                       |

## 컴포넌트
GameObject에 기능을 부여하는 부품 -> GameObject는 컴포넌트를 조합해서 만들어짐

### 구조
GameObject 아래에 Transform, Rigidbody, BoxCollider, MyCustomScript가 존재
- 모든 GameObject는 Transform 컴포넌트는 반드시 가짐

### 컴포넌트 추가 방법
1. 에디터에서
GameObject 선택 -> Inspector 창에서 Add Component 버튼 클릭

2. 코드에서
```
gameObject.AddComponent<Rigidbody>(); // 컴포넌트 추가

Rigidbody rb = GetComponent<Rigidbody>(); // 컴포넌트 가져오기
rb.velocity = new Vector3(0, 5, 0);
```

### 자주 쓰는 컴포넌트 

| 컴포넌트          | 설명                    |
| ------------- | --------------------- |
| `Transform`   | 위치/회전/크기 제어           |
| `Rigidbody`   | 중력, 물리 반응 가능          |
| `Collider`    | 충돌 감지 (Box, Sphere 등) |
| `AudioSource` | 소리 재생                 |
| `Animator`    | 애니메이션 제어              |
| `Camera`      | 화면에 보여주는 역할           |
| `Script`      | 내 로직을 직접 짜는 컴포넌트      |

### 컴포넌트 활성/비활성
```
GetComponent<MeshRenderer>().enabled = false; // 렌더링 끔
GetComponent<AudioSource>().enabled = true;   // 소리 켬
```
- 특정 컴포넌트만 키고 끄는 것 가능
- 오브젝트 전체를 끄려면 SetActive(false) 사용하기

### (헷갈렸던 부분)GameObject vs 컴포넌트
GameObject는 껍데기이고 기능은 컴포넌트가 하는 것
```
// 오브젝트에 Rigidbody 컴포넌트 붙이기
gameObject.AddComponent<Rigidbody>();

// 오브젝트에서 컴포넌트 가져오기
Rigidbody rb = gameObject.GetComponent<Rigidbody>();
```

### 주의사항
- 컴포넌트는 반드시 GetComponent<>()로 접근해야 함
- GetComponent()는 반복 호출하면 성능 저하되므로 Start에서 한 번만 쓰는게 좋음
- 스크립트도 컴포넌트임 -> 스크립트 = 사용자 정의 컴포넌트
- AddComponent는 런타임에만 작동됨
- 비활성화된 GameObject는 GetComponent()가 작동되지 않음

## Scene
- Unty 안에서 게임의 한 장면(화면, 맵, 스테이지)를 의미
- .unity 확장자를 가진 파일 하나 = 하나의 씬
- 각 씬마다 GameObject, 컴포넌트, 조명, 카메라 등 개별 설정이 가능함

### 구성 요소
- Main Camera: 플레이어가 화면을 볼 수 있도록 하는 카메라
- Directional Light: 기본 조명 (햇빛같은 것)
- Player: 움직이는 주인공 GameObject
- Floor/Terrain: 캐릭터가 서는 땅/환경
- UI Canvas: 체력바, 점수 등 UI 표시
- Managers: 게임 전체 로직을 관리하는 스크립트

### 씬 불러오기/전환
```
using UnityEngine.SceneManagement;

SceneManager.LoadScene("GameScene"); // 이름으로 로드

or

SceneManager.LoadScene(1); // 씬 빌드 인덱스로 로드

```
* LoadScene()을 사용하면 현재 씬은 언로드되고, 새 씬이 로드됨

여러 씬을 동시에 로드하려면 Additive를 사용하면 됨
```
SceneManager.LoadScene("UI", LoadSceneMode.Additive);
```
- Additive: 기존 씬을 유지하고 추가로 로드
- Single: 기존 씬을 제거하고 새 씬만 로드 -> 기본값

Scene을 바꾸면 대부분의 GameObject가 사라지게 됨 -> DontDestroyOnLoad()를 사용하면 유지 가능

### 주의사항
- SceneManager 사용하는 경우 using UnityEngine.SceneManagement; 필요함
- Scene을 코드로 불러오는 경우, Build Settings에 추가하지 않으면 SceneManager.LoadScene()에서 오류가 남

### 씬 구성 팁 (지피티 참고)

| 구성 방법                     | 설명                                                    |
| ------------------------- | ----------------------------------------------------- |
| **Empty Object로 그룹화**     | `Enemies`, `Environment` 같은 빈 GameObject 만들어 정리       |
| **Tag / Layer 활용**        | Player, Enemy 등을 구분할 때 태그 붙이기                         |
| **이름 잘 짓기**               | 나중에 찾기 쉬움 (`PlayerMoveScript`, `MainUI`, `Wall_01` 등) |
| **Hierarchy 순서 정리**       | 카메라와 라이트 위쪽, UI는 맨 아래 등 정리 습관 필요                      |
| **씬마다 GameManager 둬도 OK** | 씬마다 게임 흐름을 제어하는 스크립트 배치 가능                            |

## Sprite 렌더링
Sprite: 2D 이미지(텍스쳐)를 화면에 렌더링하기 위한 객체
-> .png나 .jpg 이미지 파일을 Sprite 타입으로 설정하면 사용할 수 있음

GameObject에 Sprite Renderer 컴포넌트를 추가해야 2D 이미지를 화면에 띄울 수 있음

### 기본 구성

| 항목                        | 설명                        |
| ------------------------- | ------------------------- |
| **Sprite**                | 표시할 이미지 (png 등)           |
| **Color**                 | 색상 또는 투명도                 |
| **Flip X/Y**              | 좌우/상하 반전                  |
| **Draw Mode**             | 그리기 방식 (단순, 9-slice 등)    |
| **Sorting Layer / Order** | 렌더링 순서 조절용 (다른 이미지와 겹칠 때) |
| **Material**              | 셰이더를 변경해서 특수효과 가능         |

### Sorting Layer & Order in Layer
- Sorting Layer: 큰 그룹
- Order in Layer: 같은 레이어 내에서 순서 (숫자 높을수록 앞)

### 주의사항
- SpriteRenderer는 3D 오브젝트에는 적용되지 않음
- Sprite 위치는 Z축(깊이)보다 Sorting Layer를 먼저 고려함
- 크기 조절 시 Transform.scale 또는 Pixel Per Unit을 조절해야 함
- 너무 큰 이미지 파일은 성능 저하를 유발함
