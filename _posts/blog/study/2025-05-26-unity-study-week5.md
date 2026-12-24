---
title: "[Unity 스터디] 5주차"
date: 2025-05-26 15:52:22 +0900
categories: [study]
tags: ["Unity 스터디"]
paper_review: false
summary: "고양이가 구름 위로 점프 해서 클리어 하는 게임을 만들어보자"
---

프로젝트 만들기

New Project -> ClimbCloud -> 게임 씬 저장해주기


고양이 화면에 드래그 드랍 한 후 인스펙터 창에서 (0, 0, 0)으로 맞추기
Add Component -> Rigidbody 추가
충돌 판정을 넣어야 하므로 Collider 추가해야함 -> Circle Collider 2D 추가
> 근데 여기서 Collider이 추가가 안됨...!!!
![](https://velog.velcdn.com/images/gmldbs3104/post/6ccd4376-5ea9-46b5-aa40-89e611d32369/image.png)
속성이 겹쳐서 안된다고 하는데 뭐가 문젠지 모르겠으니 일단 넘어가기..~
-> Rigidbody가 아닌 Rigidbody 2D여야만 문제가 발생하지 않는다!!!!!

구름을 화면에 드래그 드랍한 후 (0, -2, 0)으로 맞추기
Add Component -> Rigidbody 2D랑 box collider 적용
이때 구름은 중력 영향은 받지 않아야 해서 Rigidbody 2D의 Body Type을 Dynamic -> Kinematic으로 바꾸기

여기서 고양이 Collider의 모양을 바꿀건데 이동하는 플레이어한테는 캡슐형 콜라이더가 가장 잘 맞음 -> 반 캡슐형으로 만들기 -> 위에는 Box, 아래는 circle로 조합하면 만들 수 있음

Inspector 창에서 
circle collider 2d-> offset (0, -0.3) + radius 0.15
offset : 동일 오브젝트 안에서 오브젝트 처음부터 주어진 요소/지점까지의 변위차를 나타내는 정수형(상대주소)
box collider 2d-> size(0.3, 0.6) 
![](https://velog.velcdn.com/images/gmldbs3104/post/fb0a6709-b20c-4061-8a64-9269cfa04504/image.png)

고양이가 회전하는 것을 막기 위해 rigidbody -> constraints -> freeze rotation 체크하기
![](https://velog.velcdn.com/images/gmldbs3104/post/68744d5a-5336-4cc6-89e7-7d5623de2c70/image.png)

구름 collider 사이즈 다시 조절하기 (1.4, 0.5)
![](https://velog.velcdn.com/images/gmldbs3104/post/590704b3-b81b-4696-a306-b6065e014ef5/image.png)

컨트롤러 스크립트 작성하기 
PlayerController

```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class PlayerController : MonoBehaviour
{
    Rigidbody2D rigid2D;
    float jumpForce = 780.0f;
    float walkForce = 30.0f;
    float maxWalkSpeed = 2.0f;


    void Start()
    {
        this.rigid2D = GetComponent<Rigidbody2D>();
    }

    void Update()
    {
        //점프
        if (Input.GetKeyDown(KeyCode.Space))
        {
            this.rigid2D.AddForce(transform.up * this.jumpForce);
            //AddForce -> rigidbody 메서드
            //위쪽 방향의 힘에는 길이가 1인 위쪽 방향 벡터(transform.up)에 jumpForce값을 곱함
        }

        //좌우이동
        int key = 0;
        if (Input.GetKey(KeyCode.RightArrow)) key = 1;
        if (Input.GetKey(KeyCode.LeftArrow)) key = -1;

        //플레이어 속도
        float speedx = Mathf.Abs(this.rigid2D.velocity.x);
        
        //속도 제한
        if(speedx < this.maxWalkSpeed)
        {
            this.rigid2D.AddForce(transform.right * key * this.walkForce);
        }

        //움직이는 방향에 따라 이미지 반전
        if (key != 0)
        {
            transform.localScale = new Vector3(key, 1, 1);
            //1 오른쪽 -1 왼쪽
        }
    }
}
```

#### 애니메이션 추가
Sprite 애니메이션 : 움직임이 조금씩 바뀌는 스프라이트를 준비해서 일정한 간격으로 바꿔주는 방식 
방법
	1) 게임을 실행할 때 스크립트에서 일러스트를 한 컷씩 교체하는 방법
	2) 애니메이션 작성과 전환을 일관되게 할 수 있는 메카님 구조

메카님(Mecanim Animation)은 애니메이션을 작성하고 실행할 때 유니티 에디터에서 일관되게 조작할 수 있는 기능
스프라이트 -> 애니메이션 클립 -> 애니메이터 컨트롤러 -> Animator 컴포넌트

애니메이션 클립: 스프라이트 애니메이션을 사용할 수 있도록 스프라이트를 정리한 파일
-> 재생할 스프라이트 정보, 재생 속도, 재생 시간 등의 정보를 설정
애니메이션 컨트롤러 : 애니메이션 클립을 정리한 것이
-> 어느 시기에 어느 애니메이션 클립을 재생할지 지정

애니메이션을 추가하려는 오브젝트에 있는 Animator 컴포넌트에 애니메이터 컨트롤러를 설정하면 애니메이터 컨트롤러에서 정의한 애니메이션을 재생할 수 있음

Hierarchy -> cat 클릭한 상태에서 window -> animation -> animation ->
create(파일명: Walk)

이러면 
1. 클립 파일(Walk) 생성
2. 애니메이터 컨트롤러 파일(cat) 
3. 컨트롤러 파일이 Animator 컴포넌트에 설정
4. 플레이어에 Animator 컴포넌트가 적용

이 네가지가 자동으로 실행됨

Add Property -> Sprite Renderer -> Sprite -> +

각 초마다 walk1 2 3 이미지 드래그드랍 -> 각각 0.07, 0.14, 0.21에 위치
마지막 것도 0.07초 재생되어야 하니까 0.28 위치 클릭하고 Add Keyframe

스크립트에 애니메이션 속도 조절 추가 -> 애니메이션 재생 속도가 플레이어의 이동 속도에 비례하게
![](https://velog.velcdn.com/images/gmldbs3104/post/2928c463-bb63-42cb-b33b-e49d27e4dd56/image.png)

구름 프리팹 만들기 

Hierarchy에 있는 cloud를 project 창으로 드래그드랍 -> cloudPrefab으로 이름 바꾸기 -> 원하는대로 구름 + 배경 + 깃발 설정
![](https://velog.velcdn.com/images/gmldbs3104/post/d97832cd-146f-47c2-88fc-3c2c43a27141/image.png)
이때 배경은 layer -1로 변경


고양이에 맞춰서 카메라 이동시키기 

카메라도 게임 오브젝트의 일종이므로 일반 오브젝트와 마찬가지로 컨트롤러 스크립트로 움직임
CameraController

```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class CameraController : MonoBehaviour
{

    GameObject player;

    // Start is called before the first frame update
    void Start()
    {
        this.player = GameObject.Find("cat");
    }

    // Update is called once per frame
    void Update()
    {
        Vector3 playerPos = this.player.transform.position; //플레이어 y좌표 조사
        transform.position = new Vector3(
        transform.position.x, playerPos.y, transform.position.z); //카메라 y좌표에 반영
    }
}
```
Hierarchy -> Main Camera에 드래그드랍

#### 깃발 충돌판정
 
플레이어가 깃발에 닿으면 클리어 씬으로 전환

Physics를 사용한 충돌 판정 종류
1. Collision 모드(충돌 모드) : 오브젝트가 닿았을 때 충돌 판정 + 충돌했을 때 주변에 미치는 영향까지 포함하여 충돌 반응 실행
2. Trigger 모드(통과 모드) : 충돌 판정만 하고 충돌 응답 실행 x

충돌 후나 닿은 다음에도 물리적인 행동을 하게 하려면 양쪽 오브젝트에 Collider와 Rigidbody 적용해야 하지만 충돌 판정만 하려면 Rigidbody는 한쪽 오브젝트에만 적용해도 됨

깃발에 Box Collider 2D -> Is Trigger 체크

플레이어와 깃발이 닿았을 때 호출되는 OnTriggerEnter2D 메서드를 PlayerController로 구현

PlayerController - Update 마지막에

```
private void OnTriggerEnter2D(Collider2D other)
    {
        Debug.Log("골");
    }
```
추가

#### 씬 전환

클리어씬 감독 스크립트
ClearDirector
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement; //씬 전환할 때 필수 추가

public class ClearDirector : MonoBehaviour
{
    // Start is called before the first frame update
    void Start()
    {
        
    }

    // Update is called once per frame
    void Update()
    {
        if (Input.GetMouseButtonDown(0))
        {
            SceneManager.LoadScene("GameScene");
        }
    }
}
```
작동을 위해 씬 순서 등록하기

> File -> Build Settings에서 GameScene이랑 ClearScene 드래그앤드랍 해주고 순서는 G 0, C 1 이라고 하는데 내 버전에서는 이게 안나옴.. 
찾아보니 버전이 2023년 이후 버전부터 바뀌었다고,, 
바뀐대로 하면 
File -> Build Profiles -> Scene List -> Add Open Scenes -> SampleScene은 해제
![](https://velog.velcdn.com/images/gmldbs3104/post/5789e91b-95e0-4783-8781-7e5a268d4fe7/image.png)


최종 PlayerController 스크립트

```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

public class PlayerController : MonoBehaviour
{
    Rigidbody2D rigid2D;
    Animator animator;
    float jumpForce = 780.0f; //원래 780
    float walkForce = 20.0f; //원래 30
    float maxWalkSpeed = 2.0f;


    // Start is called before the first frame update
    void Start()
    {
        this.rigid2D = GetComponent<Rigidbody2D>();
        //rigid에서 컴포넌트를 구해 멤버 변수에 저장
        this.animator = GetComponent<Animator>();
    }

    // Update is called once per frame
    void Update()
    {
        //점프
        if (Input.GetKeyDown(KeyCode.Space) && this.rigid2D.velocity.y == 0) //스페이스 눌렸공 점프하는 중이 아닐 때
        {
            this.rigid2D.AddForce(transform.up * this.jumpForce);
            //AddForce 는 rigidbody가 갖고 있는 메서드
            //위쪽 방향의 힘에는 길이가 1인 위쪽 방향 벡터(transform.up)에 jumpForce값을 곱함
        }

        //좌우이동
        int key = 0;
        if (Input.GetKey(KeyCode.RightArrow)) key = 1;
        if (Input.GetKey(KeyCode.LeftArrow)) key = -1;

        //플레이어 속도
        float speedx = Mathf.Abs(this.rigid2D.velocity.x);

        //속도 제한
        if (speedx < this.maxWalkSpeed)
        {
            this.rigid2D.AddForce(transform.right * key * this.walkForce);
        }

        //움직이는 방향에 따라 이미지 반전
        if (key != 0)
        {
            transform.localScale = new Vector3(key, 1, 1);
            //1 오른쪽 -1 왼쪽
        }

        //플레이어의 속도에 맞춰 애니메이션 속도를 바꾼다.
        this.animator.speed = speedx / 2.0f;
        //애니메이션 재생 속도가 플레이어의 이동 속도에 비례하도록!

        if (transform.position.y < -10)
        {
            SceneManager.LoadScene("GameScene");
        }
    }

    private void OnTriggerEnter2D(Collider2D other)
    {
        Debug.Log("골");
        SceneManager.LoadScene("ClearScene");
    }
}
```
