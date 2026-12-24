---
title: "[Unity 스터디] 3주차"
date: 2025-05-13 01:35:50 +0900
categories: [study]
tags: ["Unity 스터디"]
paper_review: false
summary: "UI와 감독 오브젝트에 대하여 알아보자"
---

1단계: 화면에 놓일 오브젝트를 모두 나열한다.
- 자동차, 깃발, 지면, 거리 표시 UI

2단계: 오브젝트를 움직일 수 있는 컨트롤러 스크립트를 정한다.
- 움직이는 오브젝트: 자동차 -> 자동차 컨트롤러

3단계: 오브젝트를 자동으로 생성할 수 있도록 제너레이터 스크립트를 정한다.
- 게임을 플레이할 때 생성될 오브젝트 찾기 -> 이 게임에는 없음

4단계: UI를 갱신할 수 있도록 감독 스크립트를 준비한다. 
- UI를 갱신할 수 있는 감독 스크립트 필요

5단계: 스크립트를 만드는 흐름을 생각한다. 
- 컨트롤러 스크립트 -> 제너레이터 스크립트 -> 감독 스크립트 순서

### 1단계: 오브젝트 나열
![](https://velog.velcdn.com/images/gmldbs3104/post/17438957-3321-4b4e-9f02-70b9220ab5dd/image.png)
오브젝트들을 교재 지시에 따라 배치하였다. 오브젝트는 교재에서 제공하는 깃에서 다운받았다. 

### 2단계: 컨트롤러 스크립트 
![](https://velog.velcdn.com/images/gmldbs3104/post/99fe4406-74ee-4663-8360-1bbefb01381f/image.png)
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class CarController : MonoBehaviour
{
    float speed = 0;
    Vector2 startPos;

    void Start()
    {
        Application.targetFrameRate = 60;
    }

    void Update()
    {
        // 스와이프 길이를 구한다
        if (Input.GetMouseButtonDown(0))
        {
            // 마우스를 클릭한 좌표
            this.startPos = Input.mousePosition;
        }
        else if (Input.GetMouseButtonUp(0))
        {
            // 마우스 버튼에서 손가락을 떼었을 때 좌표
            Vector2 endPos = Input.mousePosition;
            float swipeLength = endPos.x - this.startPos.x;

            // 스와이프 길이를 처음 속도로 변환한다
            this.speed = swipeLength / 500.0f;

        }

        transform.Translate(this.speed, 0, 0);  // 이동
        this.speed *= 0.98f;                    // 감속
    }
}
```
생성한 컨트롤러를 car 오브젝트에 붙인다.

###  3단계: UI 생성
![](https://velog.velcdn.com/images/gmldbs3104/post/eda2ec6e-63e8-46f9-afe8-7f9f86716239/image.png)

Hierarchy 창에서 우클릭 한 후, Create -> UI -> TextMeshPro를 만든 후 이름을 Distance로 바꾼다. 그 후, 교재 지시에 맞춰 위치 조절을 한다. 

### 4단계: UI 감독 스크립트 작성하기

GameDirector라는 C# 스크립트를 만든 후 다음 내용을 작성한다. 
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

public class GameDirector : MonoBehaviour
{
    GameObject car;
    GameObject flag;
    GameObject distance;

    void Start()
    {
        this.car = GameObject.Find("car");
        this.flag = GameObject.Find("flag");
        this.distance = GameObject.Find("Distance");
    }

    void Update()
    {
        float length = this.flag.transform.position.x - this.car.transform.position.x;
        this.distance.GetComponent<Text>().text = length.ToString("F2") + "m" + " till Goal";
    }
    
}
```
하지만 여기서 문제가 발생하였다. 문제의 원인은 Unity 2019년 이후 버전부터는 Text 대신 TextMeshPro를 사용하기 때문에 계속 distance가 선언되었지만 값이 할당되지 않는다는 오류가 발생한 것이다. 이 문제를 해결하기 위해 다음과 같이 코드를 변경하였다.  
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using TMPro; // 추가

public class GameDirector : MonoBehaviour
{
    GameObject car;
    GameObject flag;
    GameObject distance;

    void Start()
    {
        this.car = GameObject.Find("car");
        this.flag = GameObject.Find("flag");
        this.distance = GameObject.Find("Distance");
    }

    void Update()
    {
        float length = this.flag.transform.position.x - this.car.transform.position.x;
        this.distance.GetComponent<TMP_Text>().text = length.ToString("F2") + "m" + " till Goal"; // 변경
    }
    
}
```
다음 스크립트를 작성 후, empty object를 만든 후 GameDirector라는 이름으로 바꾼 곳에 붙여주었다.

한국어가 네모로 깨져서 나오는데 해결하기 위해서는 한국어가 들어있는 폰트를 다운받아서 사용해야 한다. 

### 5단계: 효과음
car 오브젝트를 클릭한 후, 인스펙터 창에서 add component -> audio -> audio source를 선택한 후, 다운받은 오디오 소스를 추가해줬다. 여기서 Play on Awake 체크를 해제하여 게임 시작하자마자 소리가 날 수 있게 해주었다. 그리고 CarController 스크립트 update 함수 안에
```
GetComponent<AudioSource>().Play();
```
를 추가하여 스와이프한 순간 소리가 날 수 있게 하였다. 

완성본은 다음과 같다
![](https://velog.velcdn.com/images/gmldbs3104/post/92a27b5b-81ad-4568-8d54-1fef95794a7c/image.png)
