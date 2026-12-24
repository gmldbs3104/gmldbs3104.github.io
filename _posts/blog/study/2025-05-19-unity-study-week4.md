---
title: "[Unity 스터디] 4주차"
date: 2025-05-19 17:39:58 +0900
categories: [study]
tags: ["Unity 스터디"]
paper_review: false
summary: "프리팹과 충돌 판정에 대해 알아보자"
---

다루는 내용: 프리팹, 프리팹과 공장 오브젝트를 만든느 방법, 충돌을 판정하는 방법

### 1단계: 화면에 놓일 오브젝트 나열
- 플레이어, 화살, 배경, 이동 버튼, HP 게이지
- [길벗 깃허브](https://github.com/gilbutITbook/080355/tree/main/Resource/chapter5)에서 리소스 다운받기
![](https://velog.velcdn.com/images/gmldbs3104/post/41639034-d118-4491-b6d2-d2ccd3f4fa9e/image.png)
교재에 나온대로 오브젝트 배치하기
### 2단계: 컨트롤러 스크립트
- 플레이어 컨트롤러, 화살 컨트롤러

**PlayerController**
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class PlayerController : MonoBehaviour
{
    void Start()
    {

    }

    void Update()
    {
        // 왼쪽 화살표가 눌렸을 때
        if (Input.GetKeyDown(KeyCode.LeftArrow))
        {
            transform.Translate(-3, 0, 0); // 왼쪽으로 3만큼 움직인다
        }

        // 오른쪽 화살표가 눌렸을 때
        if (Input.GetKeyDown(KeyCode.RightArrow))
        {
            transform.Translate(3, 0, 0);
        }
    }
    
}

```
**ArrowController**
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class ArrowController : MonoBehaviour
{
    void Start()
    {

    }

    void Update()
    {
        // 프레임마다 등속으로 낙하시킨다
        transform.Translate(0, -0.1f, 0);

        // 화면 밖으로 나오면 오브젝트를 소멸시킨다
        if (transform.position.y < -5.0f)
        {
            Destroy(gameObject);
        }
    }
    
}
```

#### 충돌 판정하기
충돌 판정 알고리즘 
오브젝트의 형상을 원형이라고 가정하고 충돌 판정을 함
피타고라스의 정리를 이용하면 각 원 사이의 거리를 구할 수 있음 
원 1의 중심을 p1, 반지름을 r1, 원 2의 중심을 p2, 반지름을 r2라 할 때 두 원의 중심 사이의 거리 d는
d = sqrt((p1.x - p2.x)^2 + (p1.y - p2.y)^2)
![](https://velog.velcdn.com/images/gmldbs3104/post/901d9292-ada5-48d9-8129-b2987a819d33/image.png)
여리서 두 원의 중심간의 거리 d가 r1+r2보다 크면 두 원은 충돌하지 않고, 작으면 두 원은 충돌한다. 
![](https://velog.velcdn.com/images/gmldbs3104/post/f291f4cf-4080-498d-891a-40ddb7055d09/image.png)
다음 알고리즘을 사용하여 ArrowController에 충돌 판정 스크립트를 추가해준다. 

**수정한 ArrowController**
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class ArrowController : MonoBehaviour
{
    GameObject player;

    void Start()
    {
        this.player = GameObject.Find("player");

    }

    void Update()
    {
        // 프레임마다 등속으로 낙하시킨다
        transform.Translate(0, -0.1f, 0);

        // 화면 밖으로 나오면 오브젝트를 소멸시킨다
        if (transform.position.y < -5.0f)
        {
            Destroy(gameObject);
        }

        // 충돌 판정
        Vector2 p1 = transform.position;        // 화살의 중심 좌표
        Vector2 p2 = this.transform.position;   // 플레이어의 중심 좌표
        Vector2 dir = p1 -p2;
        float d = dir.magnitude;
        float r1 = 0.5f;    // 화살 반경
        float r2 = 1.0f;    // 플레이어 반경

        if (d < r1 + r2)
        {
            // 충돌한 경우 화살을 지운다
            Destroy(gameObject);
        }
    }
    
}

```
여기서 r값의 크기를 바꾸면 충돌 판정의 범위가 줄거나 늘어나게 된다.

### 3단계: 제너레이터 스크립트
각 용어를 공장으로 비유하자면 다음과 같다: 
공장 - 게임 오브젝트
설계도 - 프리팹
양산 기계 - 제너레이터 스크립트
제품 - 인스턴스 

이와 같이 같은 오브젝트를 많이 만드록 싶을 때 주로 프리팹 사용 -> 변경사항이 있을 때 프리팹 파일만 수정하면 된다는 장점

사용 방법: 프리팹 생성 -> 제너레이터 스크립트 생성 -> 빈 오브젝트에 제너레이트 스크립트 적용 -> 제너레이터 스크립트에 프리팹 전달

- 화살을 자동으로 생성하기 위한 제너레이터 스크립트 (화살 제너레이터)
프리팹으로 사용할 오브젝트를 Hierarchy 창에서 Project 창으로 드래그 드롭하기 -> Hierarchy 창에 있는 arrow는 삭제

**ArrowGenerator**


```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class ArrowGenerator : MonoBehaviour
{
    public GameObject arrowPrefab;
    float span = 1.0f;
    float delta = 0;

    void Update()
    {
        this.delta += Time.deltaTime;
        if (this.delta > this.span)
        {
            this.delta = 0;
            GameObject go = Instantiate(arrowPrefab);
            int px = Random.Range(-6, 7);
            go.transform.position = new Vector3(px, 7, 0);
        }
    }
    
}

```
- delta에 시간을 모으고, 총 모아진 시간이 1초 이상이 되면 화살 생성
- Instantiate 메서드는 매개변수로 프리팹을 전달하면 반환 값으로 프리팹 인스턴스를 돌려줌
- x 좌표 -6에서 6 사이에서 불규칙하게 생성되게 하기 위해서 Random 클래스의 Range 메서드 사용 -> 무작위 정수 반환함

Empty 오브젝트를 만든 후 ArrowGenerator로 설정 후 스크립트 연결하기

#### 제너레이트 스크립트에 프리팹 전달하기
**아웃렛 접속**
1. 스크립트 변수 앞에 public 접근 수식자 붙이기
2. public 접근 수식자를 붙인 변수가 Inspector 창에 보임
3. Inpector 창에 대입할 오브젝트를 드래그 드롭

>근데 여기서 문제가 발생하였다

실행하였을 때 화살이 생성되지도, 떨어지는 모션이 보이지도 않았다.
일단 화살이 제대로 생성되고 있는지를 확인하기 위하여 디버그 코드를 작성하였다. 
Instancitate 바로 아래에 다음 디버그 로그를 추가하였다
```
Debug.Log("Arrow Created at: " + go.transform.position);

```
![](https://velog.velcdn.com/images/gmldbs3104/post/e7acb831-11da-4c62-bc19-7e69810ea28a/image.png)
실행하였을 때 다음과 같이 생성은 제대로 되는 모습을 확인할 수 있었다. 하지만 게임 실행하였을때 화살은 전혀 보이지 않고 있다. 
따라서 렌더링 문제 아닐까 싶다. 

![](https://velog.velcdn.com/images/gmldbs3104/post/5271c39c-111b-4ea2-b1bb-e5251ec49e4a/image.png)
> 로그를 찍어보니 여기서 또 다른 문제를 확인하였다. 

랜덤 함수를 사용하였지만 화살이 랜덤한 위치가 아닌 계속 같은 위치에서 생성이 된다는 것이다. 

이 문제를 해결하기 위하여 ArrowGenerator 스크립트에 Start 함수를 만든 후 다음 코드를 추가하여 랜덤을 초기화 해주었더니 해결되었다
![](https://velog.velcdn.com/images/gmldbs3104/post/82e40c53-cc95-4185-a289-1433f1009db8/image.png)

```
Random.InitState(DateTime.Now.Millisecond);
```

### 4단계 UI 갱신용 감독 스크립트
- HP 게이지를 UI로 관리함 -> HP 게이지 갱신할 수 있는 감독 스크립트

Hierarchy 창에서 UI -> Image 선택한 후 이름을 hpGauge로 변경한다. 그리고 Project 창에 있는 이미지를 Inspector 창 -> Source Image에 드래그 드롭

#### 앵커 포인트 설정
화면 크기가 바뀔때 어디 위치를 원점으로 UI 부품 좌표를 다시 계산하는지 지정해주는 포인트 
![](https://velog.velcdn.com/images/gmldbs3104/post/81d87e74-84aa-4918-82de-97f18e1efddb/image.png)

![](https://velog.velcdn.com/images/gmldbs3104/post/56156ddf-8692-477d-9c2b-1c81b910aafb/image.png)

#### Fill Method
Horizontal : 가로 방향으로 이미지를 잘라냄
Vertical : 세로 방향으로 이미지를 잘라냄
Radical 90 : 90도 선형으로 이미지를 잘라냄
Radical 180 : 반원형으로 이미지를 잘라냄
Radical 360 : 원형으로 이미지를 잘라냄 

![](https://velog.velcdn.com/images/gmldbs3104/post/eb6f0b41-fa29-4526-8414-141e245056dc/image.png)
hp 게이지 줄여나가는 UI를 위해 다음과 같이 설정했다. 

**GameDirector**
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

public class GameDirector : MonoBehaviour
{
    GameObject hpGauge;

    void Start()
    {
        this.hpGauge = GameObject.Find("hpGauge");
    }

    public void DecreaseHp()
    {
        this.hpGauge.GetComponent<Image>().fillAmount -= 0.1f;
        
    }
}

```

HP가 줄은 사실을 감독 스크립트에게 전달하려면 ArrowController에 충돌 판정 처리를 추가해야 한다. 따라서 if (d < r1 + r2) 안에 다음 코드를 추가한다. 
```
GameObject director = GameObject.Find("GameDirector");
director.GetComponent<GameDirector>().DecreaseHp();
```

#### 이동 버튼 만들기
**PlayerController** 
스크립트에 다음 내용을 추가한다. 
```
    public void LButtonDown()
    {
        transform.Translate(-3, 0, 0);
    }

    public void RButtonDown()
    {
        transform.Translate(3, 0, 0);
    }
```


![](https://velog.velcdn.com/images/gmldbs3104/post/17012305-3ea0-4a9a-8976-67759486e4c0/image.png)
Hierarchy 창에서 RButton을 누른 후, On Click 에서 + 버튼을 누른다. Hierarchy 창에 있는 player와 연결시키고 No Function을 눌러서 PlayerController에 있는 RButtonDown 스크립트를 찾는다. LButton에도 똑같이 적용시킨다. 

> 추가 구현

- hp가 다 닳으면 게임 종료 메세지, 다시 하기 버튼 나오게 하기

GameDirector 스크립트에 조건 추가해주기 

- 더블 이동 구현
