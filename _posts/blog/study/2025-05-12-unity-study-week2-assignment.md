---
title: "Unity 스터디 2주차 - 과제"
date: 2025-05-12 16:08:41 +0900
categories: [study]
tags: ["Unity 스터디"]
paper_review: false
summary: "미로찾기 게임을 만들어보자"
---

게임 설계 방법
1. 게임 기획
2. 게임 리소스 생각
	1. 화면에 놓일 오브젝트 모두 나열
    2. 오브젝트를 움직일 수 있는 컨트롤러 스크립트 정하기
    3. 오브젝트를 자동으로 생성할 수 있도록 제너레이터 스크립트 정하기
    4. UI를 갱신할 수 있도록 감독 스크립트 준비
    5. 스크립트 만드는 흐름 생각
3. 게임 작성
프로젝트 작성 -> 오브젝트 배치 -> 스크립트 작성 -> 스크립트 적용 


1. 게임 기획
3장까지 배운 내용: c# 스크립트 기초, 마우스 클릭 이벤트 처리, Transform 컴포넌트 제어, 단순 애니메이션/움직임 -> 회전, 이동을 활용한 게임
내가 만들 게임 -> 미로 찾기 게임

    
3. 게임 작성하기
- 방향키로 플레이어 이동시키기
- 탈출 지점에 도착하여 상자를 누르면 탈출 성공 메시지를 띄우기


제작 과정
1. 미로 모양으로 오브젝트(벽) 배치
![](https://velog.velcdn.com/images/gmldbs3104/post/f942a5a8-ab33-4dc9-a80a-d0d296b1df6b/image.png)
인터넷에서 찾은 미로 모양을 참고하여 벽을 만들었다. 이때 hierarchy 창에서 효과적으로 관리해주기 위하여 Wall 이라는 Empty object를 하나 만든 후 Wall 이라는 이름을 붙인 후, 이 안에 모든 벽 오브젝트를 넣었다. 

```
질문할 것: 혹시 오브젝트끼리 정렬 같은건 없을까요...? 
벽이 너무 울퉁불퉁하게 만들어지는데 -> 타일맵으로 찍으면 됨
```

2. 플레이어 제작
- 플레이어 만들기 -> 플레이어 이동 스크립트 만들기
원형으로 플레이어를 만들었다. 플레이어는 충돌을 감지할 수 있어야 하기 때문에 Rigidbody2D와 Circle Collider 2D를 추가한다. 이때,Rigidbody2D의 Gravity를 0으로 만들지 않으면 플레이어가 아래로 추락하므로 반드시 바꾸어야 한다. 
![](https://velog.velcdn.com/images/gmldbs3104/post/b0653388-e2b9-461f-83e1-1d298a0532e3/image.png)

플레이어 이동 스크립트는 다음과 같다. (~~지피티의 도움을 받았다..~~)
```
using UnityEngine;

public class PlayerMovement : MonoBehaviour
{
    public float moveSpeed = 5f; // 이동 속도 조절
    private Rigidbody2D rb; // Rigidbody2D 컴포넌트 저장하는 변수
    private Vector2 moveInput; // 키보드 입력 받아서 방향을 저장하는 2D 방향 벡터

    void Start()
    {
        rb = GetComponent<Rigidbody2D>(); // 시작할 때 Rigidbody2D 컴포넌트 찾아서 저장
    }

    void Update()
    {
        // 입력 감지
        moveInput.x = Input.GetAxisRaw("Horizontal");
        moveInput.y = Input.GetAxisRaw("Vertical");
        // moveInput.Normalize(); // 대각선 이동 시 속도 균일하게
    }

    void FixedUpdate() // 물리 연산 전용 함수
    {
        rb.linearVelocity = moveInput * moveSpeed; // 방향 벡터 * 속도 = 실제 이동 속도 계산
    }
}
```
이 스크립트를 플레이어에 붙이면 
![](https://velog.velcdn.com/images/gmldbs3104/post/3510fe20-c176-4e69-a8d3-4e3b571e2d85/image.png)
이렇게 속도를 조절하는 칸이 생기게 된다.

![](https://velog.velcdn.com/images/gmldbs3104/post/cfa2c79d-4bd1-4c32-a823-f0cbb6875e07/image.png)
플레이어 태그로 바꿔준다. 

이때, 벽과 플레이어가 충돌하지 않는 오류가 생기게 되었다. 벽에 Boxcollider2D 컴포넌트를 추가하여도 해결되지 않아서 헤메고 있었는데 벽과 플레이어의 레이어가 달라서 발생한 문제였다. 다행히 플레이어와 벽의 레이어를 같게 지정해주니 해결되었다. 


3. 골 지점 만들기 -> 골 도달 처리 -> 메시지 띄우기
![](https://velog.velcdn.com/images/gmldbs3104/post/b8fc4900-d616-4028-a95e-ace06f618a1b/image.png)
삼각형으로 골을 만들고
![](https://velog.velcdn.com/images/gmldbs3104/post/c3a1427d-88f8-4ce2-98da-791538f01a11/image.png)
collider 생성 후 Is Trigger를 체크해준다 

GoalTrigger라는 스크립트를 생성한 후 다음 코드를 입력한다. 
```
using UnityEngine;

public class GoalTrigger : MonoBehaviour
{
    void OnTriggerEnter2D(Collider2D other)
    {
        if (other.CompareTag("Player"))
        {
            Debug.Log("탈출 성공!");
        }
    }
}

```
이 스크립트를 Goal에 부착한 후 실행하였다. 

![](https://velog.velcdn.com/images/gmldbs3104/post/d3923aef-85ea-4aec-8e0c-d2c766092b72/image.png)
콘솔창에 탈출 성공이라는 메세지가 제대로 출력되는 모습을 확인할 수 있었다. 
