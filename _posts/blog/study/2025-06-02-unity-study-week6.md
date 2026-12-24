---
title: "[Unity 스터디] 6주차"
date: 2025-06-02 15:41:55 +0900
categories: [study]
tags: ["Unity 스터디"]
paper_review: false
summary: "마리오st 2D 플랫포머 게임을 만들어보자"
---

개인 2D 게임 개발
- 마리오 게임이랑 최대한 비슷하게 만들기,, 

### 기획
필요한 에셋: 배경, 바닥 타일, 깃발, 스파이크, 코인, 캐릭터
필요한 구현: 
- 캐릭터 걷기, 점프, 달리기
- 코인 획득시 UI에서 점수 오르는 게 보여야 함
- 적을 밟으면 적이 사라짐
- 적이나 스파이크랑 부딪히면 체력이 깎임
- 일시정지, 재시작 UI 만들기
- 깃발에 닿으면 레벨 클리어 했다는 UI 뜨게 하기

1단계: 화면에 놓일 오브젝트 나열
- 메인 캐릭터, 지면, 적, 스파이크, 코인, 깃발, hp 표시 UI, 점수 표시 UI, 일시정지 UI, 클리어 화면 UI

2단계: 오브젝트를 움직일 수 있는 컨트롤러 스크립트
- 움직이는 오브젝트: 
	캐릭터 -> 캐릭터 컨트롤러 (PlayerController)
    적 -> 적 컨트롤러(EnemyController)
    카메라 -> 카메라 컨트롤러(CameraController)
    
3단계: 오브젝트를 자동으로 생성할 수 있는 제너레이터 스크립트
- 이 게임에는 없음

4단계: UI를 갱신할 수 있는 감독 스크립트
- HP, 점수, 일시정지, 클리어 화면 관한 내용 포함시키기 (GameDirector)

5단계: 스크립트 만드는 흐름 생각하기
- 컨트롤러 스크립트 -> 제너레이터 스크립트 -> 감독 스크립트 순서

### 개발
> #### 1단계

#### 타일맵 사용하기
**1. 그리드 생성하기**
![](https://velog.velcdn.com/images/gmldbs3104/post/c46afe91-040d-451f-95ca-3cabe6326fc8/image.png)
hierarchy창에서 2d object - tilemap - rectangular
**2. 타일 팔레트 꺼내기**
![](https://velog.velcdn.com/images/gmldbs3104/post/f6f6ebd8-c30f-496d-9c8b-a2245f472f18/image.png)
window - 2d - tile palette 
빈 공간에 에셋 그래그 드랍한 후 create new palette 눌러서 저장
![](https://velog.velcdn.com/images/gmldbs3104/post/080db9c8-b427-49f5-a12e-0c5655e3d2d1/image.png)
그리드 사이즈를 조정해서 빈칸이 생긴 부분을 없애준다
![](https://velog.velcdn.com/images/gmldbs3104/post/9c05f115-2e5d-46f9-afcf-a95b723c6d4e/image.png)
Tilemap Collider 2D를 추가해 지면으로 인식할 수 있게 한다
tag도 Ground로 설정하기!!

> 투명 블럭 같은걸로 player 일정 범위 이상 못움직이게 하고 싶은데 어떻게 해야하는지 모르겠다..

> #### 2단계 - Player

1. 플레이어를 움직일 수 있도록 playercontroller 스크립트 만들기
지난 고양이 점프점프 게임에서 사용했던 코드를 따옴
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class PlayerController : MonoBehaviour
{
    Rigidbody2D rigid2D;
    
    float jumpForce = 5.0f;               // Impulse 방식으로 바꾸는 게 더 직관적
    float walkForce = 50.0f;
    float maxWalkSpeed = 2.0f;

    int jumpCount = 0;                    // 현재 점프 횟수
    int maxJumpCount = 2;                // 최대 2번까지 점프 가능 (더블점프)

    void Start()
    {
        this.rigid2D = GetComponent<Rigidbody2D>();
    }

    void Update()
    {
        // 점프
        if (Input.GetKeyDown(KeyCode.Space) && jumpCount < maxJumpCount)
        {
            this.rigid2D.linearVelocity = new Vector2(this.rigid2D.linearVelocity.x, 0); // 점프 전 수직 속도 초기화
            this.rigid2D.AddForce(Vector2.up * this.jumpForce, ForceMode2D.Impulse);
            jumpCount++;
        }

        // 좌우 이동
        int key = 0;
        if (Input.GetKey(KeyCode.RightArrow)) key = 1;
        if (Input.GetKey(KeyCode.LeftArrow)) key = -1;

        float speedX = Mathf.Abs(this.rigid2D.linearVelocity.x);

        if (speedX < this.maxWalkSpeed)
        {
            this.rigid2D.AddForce(Vector2.right * key * this.walkForce);
        }

        if (key != 0)
        {
            transform.localScale = new Vector3(key * 3, 3, 3);
        }
    }

    // 바닥과 닿았을 때 점프카운트 초기화
    private void OnCollisionEnter2D(Collision2D collision)
    {
        if (collision.gameObject.CompareTag("Ground"))
        {
            jumpCount = 0;
        }
    }
}

```
![](https://velog.velcdn.com/images/gmldbs3104/post/6b9c24cd-19f0-4cca-b279-57534bc66eac/image.png)

플레이어가 굴러다니는 것을 방지하기 위해 z축은 고정하기
더블 점프까지만 가능하게 maxJumpCount 변수를 추가해서 땅에 닿은 후 점프를 최대 2번까지만 가능하게 만들었다

2. 플레이어에 애니메이션 추가하기 

**걷는 모션**
Hierarchy -> player 클릭한 상태에서 window -> animation -> animation ->
create(파일명: Walk)
Add Property -> Sprite Renderer -> Sprite -> + 
각 초마다 walk 이미지 드래그드랍
![](https://velog.velcdn.com/images/gmldbs3104/post/5746390a-477c-4673-8679-62526903e28f/image.png)

**점프하는 모션**
위랑 같은 방법으로 만들어줌 
![](https://velog.velcdn.com/images/gmldbs3104/post/39cfbe89-609e-4c65-bb0c-b934a79b10d3/image.png)

**모션 연결하기**
![](https://velog.velcdn.com/images/gmldbs3104/post/2c4d5eca-9448-4ddd-8e5b-215dd2c55cc5/image.png)
파라미터 추가하기  
![](https://velog.velcdn.com/images/gmldbs3104/post/0e6a2967-cb40-4e91-8353-13a5bfabbee3/image.png)
우클릭해서 Make Transition 누른 후 연결
![](https://velog.velcdn.com/images/gmldbs3104/post/c7c561fb-64eb-4c0c-bc7c-d7eda60734b9/image.png)

연결선 클릭해서 조건 입력해주기

코드 수정해주기
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class PlayerController : MonoBehaviour
{
    Rigidbody2D rigid2D;
    Animator animator;

    float jumpForce = 6.0f;
    float walkForce = 40.0f;
    float maxWalkSpeed = 3.0f;

    int jumpCount = 0;
    int maxJumpCount = 2;

    void Start()
    {
        this.rigid2D = GetComponent<Rigidbody2D>();
        this.animator = GetComponent<Animator>();
    }

    void Update()
    {
        // 점프
        if (Input.GetKeyDown(KeyCode.Space) && jumpCount < maxJumpCount)
        {
            rigid2D.linearVelocity = new Vector2(rigid2D.linearVelocity.x, 0);
            rigid2D.AddForce(Vector2.up * jumpForce, ForceMode2D.Impulse);
            jumpCount++;
            Debug.Log("JumpCount: " + jumpCount);

            // 애니메이터에 점프 횟수 전달
            animator.SetInteger("jumpCount", jumpCount);
        }

        // 좌우 이동
        int key = 0;
        if (Input.GetKey(KeyCode.RightArrow)) key = 1;
        if (Input.GetKey(KeyCode.LeftArrow)) key = -1;

        float speedX = Mathf.Abs(rigid2D.linearVelocity.x);

        // 속도 제한
        if (speedX < maxWalkSpeed)
        {
            rigid2D.AddForce(Vector2.right * key * walkForce);
        }

        // 이동 방향에 따라 이미지 반전
        if (key != 0)
        {
            transform.localScale = new Vector3(key * 3, 3, 3);
            animator.SetBool("isWalking", true); // 걷는 중
        }
        else
        {
            animator.SetBool("isWalking", false); // 멈춤
        }
    }

    private void OnCollisionEnter2D(Collision2D collision)
    {
        if (collision.gameObject.CompareTag("Ground"))
        {
            jumpCount = 0;
            animator.SetInteger("jumpCount", 0); // 착지 시 점프 수 초기화
        }
    }
}

```
> 여기서 더블 점프 애니메이션으로 전환이 안되는 문제가 발생함 

![](https://velog.velcdn.com/images/gmldbs3104/post/b32a4250-c0d7-4b5c-a9ce-35ec5f4edeaa/image.png)
점프에 디버그 로그 추가했을때 jumpcount 변수에는 문제가 없었음
문제는 walk에서 jump로 가는 전이가 연결되지 않았기 때문이었음!!!
![](https://velog.velcdn.com/images/gmldbs3104/post/b45dd57e-e403-430c-af14-3b79794a15d9/image.png)

이렇게 수정해주니 문제가 해결됨 
> 근데 점프 모션이 너무 느린..? 문제는 어떻게 해결하는건지 모르겠음 

> #### 2단계 - Enemy

player와 일정 거리가 되면 따라오는 적 구현하기
**EnemyController**
```
using UnityEngine;

public class EnemyController : MonoBehaviour
{
    public Transform player;
    public float followRange = 5f;
    public float stopRange = 7f;
    public float moveSpeed = 2f;
    public float stepHeight = 0.3f; // 장애물 올라갈 높이
    public LayerMask groundLayer;

    private Rigidbody2D rb;
    private bool isFollowing = false;
    private bool isGrounded = false;

    void Start()
    {
        rb = GetComponent<Rigidbody2D>();
    }

    void Update()
    {
        float distance = Vector2.Distance(transform.position, player.position);

        if (distance < followRange)
            isFollowing = true;
        else if (distance > stopRange)
            isFollowing = false;
    }

    void FixedUpdate()
    {
        // 땅 체크
        Vector2 origin = (Vector2)transform.position;
        Vector2 down = Vector2.down;
        float groundCheckDistance = 0.1f;

        isGrounded = Physics2D.Raycast(origin, down, groundCheckDistance, groundLayer);

        if (isGrounded)
        {
            Vector2 forward = Vector2.right; // 오른쪽 방향, 필요시 반대로 설정 가능

            RaycastHit2D hitLow = Physics2D.Raycast(origin + new Vector2(0, 0.1f), forward, 0.1f, groundLayer);
            RaycastHit2D hitHigh = Physics2D.Raycast(origin + new Vector2(0, stepHeight), forward, 0.1f, groundLayer);

            if (hitLow.collider != null && hitHigh.collider == null)
            {
                // 장애물이 한 블록 높이 정도이면 올라감
                rb.position += new Vector2(0, stepHeight);
            }
        }

        if (isFollowing)
        {
            Vector2 direction = ((Vector2)player.position - rb.position).normalized;
            Vector2 targetPos = rb.position + direction * moveSpeed * Time.fixedDeltaTime;
            rb.MovePosition(targetPos);
        }
        else
        {
            // 멈추거나 정지할 경우 속도 0으로
            rb.linearVelocity = Vector2.zero;
        }
    }
}


```

스크립트 생성 후 enemy에 드래그드랍
![](https://velog.velcdn.com/images/gmldbs3104/post/1b7d4716-e1ee-4e98-ad14-c13ab0c84eee/image.png)
player 연결해주기

> 적이 공중을 떠다니면서 플레이어를 따라다니는 문제가 생김... 이걸 해결하기 위해 코드를 수정하면 아예 안따라오는 문제가 또 발생해버림.. 일단은 넘어가기

> 2단계 - 카메라

**CameraController** 
스크립트는 지난 고양이 점프점프 게임에서 변형

```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class CameraController : MonoBehaviour
{
    GameObject player;

    void Start()
    {
        this.player = GameObject.Find("Player");
    }

    void Update()
    {
        Vector3 playerPos = this.player.transform.position;
        transform.position = new Vector3(
            playerPos.x,               // X축은 플레이어 따라감
            transform.position.y,      // Y축은 고정
            transform.position.z       // Z축도 고정
        );
    }
}

```
메인 카메라에 드래그 드랍해서 붙여주기

> #### 4단계 - UI

**체력바 구현**

이미지와 코드는 화살 피하기 게임에서 따온 후 변형함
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

**EnemyController**에 해당 코드 추가
```
    void OnCollisionEnter2D(Collision2D collision)
    {
        if (collision.gameObject.CompareTag("Player"))
        {
            if (gameDirector != null)
            {
                gameDirector.DecreaseHp();
                Debug.Log("플레이어와 충돌! HP 감소");
            }
            else
            {
                Debug.LogError("gameDirector가 연결되지 않았습니다!");
            }
        }
    }

```
![](https://velog.velcdn.com/images/gmldbs3104/post/4e2bc556-d29f-461c-b97e-acd0d29f1fd0/image.png)
캔버스 하단에 이미지는 hpGauge로 이름 변경해주기
![](https://velog.velcdn.com/images/gmldbs3104/post/bb140e7c-bf0a-4a10-8152-758df25589de/image.png)
위에서부터 줄어드는 hp바 만들기 위해서는 다음과 같이 설정
![](https://velog.velcdn.com/images/gmldbs3104/post/cf6e334a-a05f-44a3-8b9b-3670eecd1d5c/image.png)
EnemyController 스크립트 Game Director에 캔버스 붙이는거 잊으면 안됨!!

> #### HP 관련 추가 구현

**1. Spike** 
![](https://velog.velcdn.com/images/gmldbs3104/post/b125b526-6c61-4837-8082-5da50587ef4f/image.png)
PlayerController 코드에 다음 내용 추가
```
    private void OnCollisionEnter2D(Collision2D collision)
    {
        // 바닥 착지
        if (collision.gameObject.CompareTag("Ground"))
        {
            jumpCount = 0;
            animator.SetInteger("jumpCount", 0);
        }

        // 체력 깎는 태그들
        if (collision.gameObject.CompareTag("Spike") || collision.gameObject.CompareTag("Enemy"))
        {
            if (gameDirector != null)
            {
                gameDirector.DecreaseHp();
            }
        }
    }
```
그리고 EnemyController에 해당 선언 추가
```
    GameDirector gameDirector;
```
**2. Item**

GameDirector에 체력 증가 함수 추가하기
```
public void IncreaseHp()
{
    Image img = this.hpGauge.GetComponent<Image>();
    img.fillAmount += 0.1f;

    // 최대 체력 초과 방지
    if (img.fillAmount > 1.0f)
    {
        img.fillAmount = 1.0f;
    }
}

```
![](https://velog.velcdn.com/images/gmldbs3104/post/9793c1d5-b1c2-4637-8bdf-1b786f83f1eb/image.png)
item 태그 추가
![](https://velog.velcdn.com/images/gmldbs3104/post/287942f4-de2a-41e3-abb5-bc9d842c7318/image.png)
is trigger 추가

PlayerController에서 아이템 먹기 처리하기
아래 코드 추가하기
```
private void OnTriggerEnter2D(Collider2D other)
{
    if (other.gameObject.CompareTag("Item"))
    {
        if (gameDirector != null)
        {
            gameDirector.IncreaseHp(); // 체력 회복
        }

        Destroy(other.gameObject); // 아이템 제거
    }
}
```

**일시정지 구현**

setting 버튼을 누르면 판넬이 띄워짐과 동시에 화면이 일시정지 되게 만들기 
![](https://velog.velcdn.com/images/gmldbs3104/post/3fdd13be-bc6b-47e7-9c7d-44b729d20487/image.png)
버튼 배치해주기
![](https://velog.velcdn.com/images/gmldbs3104/post/c942b9ae-ac33-4e8e-83b8-5236c41f5ef9/image.png)
Hierarchy 창에서 다음과 같은 형태로 되게 만들기



**PauseManager**
```
using UnityEngine;
using UnityEngine.SceneManagement;

public class PauseManager : MonoBehaviour
{
    public GameObject pausePanel; // PausePanel을 Inspector에서 연결
    private bool isPaused = false;

    public void OnClickSetting()
    {
        Time.timeScale = 0f; // 게임 일시정지
        pausePanel.SetActive(true);
        isPaused = true;
    }

    public void OnClickResume()
    {
        Time.timeScale = 1f; // 게임 재시작
        pausePanel.SetActive(false);
        isPaused = false;
    }

    public void OnClickRestart()
    {
        Time.timeScale = 1f; // 씬 리로드 전 타임스케일 원상복구
        SceneManager.LoadScene(SceneManager.GetActiveScene().name);
    }
}

```
![](https://velog.velcdn.com/images/gmldbs3104/post/dfdc318f-380e-480c-8f1d-319b025f2811/image.png)
빈 오브젝트 생성 후 PauseManager 드래드드랍
![](https://velog.velcdn.com/images/gmldbs3104/post/0c0cb539-3757-4658-8433-5bb26d14bb35/image.png)
스크립트 연결
![](https://velog.velcdn.com/images/gmldbs3104/post/f517327b-427a-45ae-ba8a-325f59d2d4a5/image.png)
각 버튼에 onClick 이벤트 추가하기
![](https://velog.velcdn.com/images/gmldbs3104/post/03c854cd-da72-41b5-89c4-3d0eccaa39d8/image.png)
판넬에 체크표시 해제해서 setting 누르지 않으면 화면에 표시가 안되게 만들기

**hp 다 닳았을때 재시작 하는 것 구현**
![](https://velog.velcdn.com/images/gmldbs3104/post/9958796a-42c5-4d8e-9b07-3d275918618f/image.png)
UI 구성해주기
![](https://velog.velcdn.com/images/gmldbs3104/post/09845a49-24d7-4616-b970-9a8b679dcc30/image.png)

GameDirector 코드 수정
```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using UnityEngine.SceneManagement;


public class GameDirector : MonoBehaviour
{
    GameObject hpGauge;
    public GameObject gameOverPanel;

    void Start()
    {
        this.hpGauge = GameObject.Find("hpGauge");
        gameOverPanel.SetActive(false);
    }

    public void DecreaseHp()
    {
        Image img = this.hpGauge.GetComponent<Image>();
        img.fillAmount -= 0.1f;

        if (img.fillAmount <= 0f)
        {
            GameOver();
        }
    }

    public void IncreaseHp()
    {
        Image img = this.hpGauge.GetComponent<Image>();
        img.fillAmount += 0.1f;

        // 최대 체력 초과 방지
        if (img.fillAmount > 1.0f)
        {
            img.fillAmount = 1.0f;
        }
    }

    void GameOver()
    {
        Time.timeScale = 0f;
        gameOverPanel.SetActive(true);
    }

    public void RestartGame()
    {
        Time.timeScale = 1f;
        SceneManager.LoadScene(SceneManager.GetActiveScene().name);
    }

}
```
![](https://velog.velcdn.com/images/gmldbs3104/post/fcb19421-5441-4aea-9b96-20b5fcebb0ac/image.png)
오브젝트 만든 후 GameDirector 스크립트 드래그드랍
GameOverPanel 연결해주기
![](https://velog.velcdn.com/images/gmldbs3104/post/7d6fa3be-a9d7-4eea-80cd-b8fb92cd9078/image.png)
restart 버튼에 다음과 같이 연결

**클리어 화면 구현**
![](https://velog.velcdn.com/images/gmldbs3104/post/e1d6d1e9-eaab-4f67-a173-0667c14c81f6/image.png)
트로피를 화면에 적절히 배치해주기
![](https://velog.velcdn.com/images/gmldbs3104/post/0eb7ec50-87b9-4cf2-9a6d-50acb7db7c42/image.png)
is trigger 체크해주기

![](https://velog.velcdn.com/images/gmldbs3104/post/7abde4a7-e9e4-48f3-a058-d0f5c6c13c78/image.png)
태그 설정

PlayerController에 내용 추가해주기
```
using UnityEngine.SceneManagement; // 씬 전환을 위해 필요

private void OnTriggerEnter2D(Collider2D other)
{
    if (other.gameObject.CompareTag("Goal"))
    {
        SceneManager.LoadScene("GameClear"); // 씬 이름 정확히 쓰기
    }
}

```

![](https://velog.velcdn.com/images/gmldbs3104/post/58c0a367-362d-4336-a03b-ee892b3a97ae/image.png)
GameClear 씬 만들기
![](https://velog.velcdn.com/images/gmldbs3104/post/803dc9d2-c4c4-45bf-83aa-fbbf9315f1fe/image.png)
File - build profiles - scene list에서 씬 추가하기

게임 완성!!!!!!!!!!
