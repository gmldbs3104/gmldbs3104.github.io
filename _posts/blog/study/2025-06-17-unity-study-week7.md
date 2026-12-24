---
title: "[Unity 스터디] 7주차"
date: 2025-06-17 16:33:00 +0900
categories: [study]
tags: ["Unity 스터디"]
paper_review: false
summary: "마리오st 2D 플랫포머 게임을 만들어보자-2"
---

### 이번주 구현할 것
1. 체크포인트 구현하기
2. enemy 움직임 고치기
3. 추가 화면 구현하기
---시간 남으면-----
4. 새로운 맵 구현(스테이지 형식으로 되게끔) 
5. 일정시간 enemy 공격이 무효처리 되는 무적 아이템


#### 1. 체크포인트
![](https://velog.velcdn.com/images/gmldbs3104/post/40f068d8-ba7d-418c-b4f1-7ae787143187/image.png)
체크포인트 오브젝트를 만든 후 Collider2D 추가한 후 is trigger 체크해주기

```
using UnityEngine;

public class Checkpoint : MonoBehaviour
{
    void OnTriggerEnter2D(Collider2D other)
    {
        if (other.CompareTag("Player"))
        {
            GameDirector gd = FindObjectOfType<GameDirector>();
            if (gd != null)
            {
                gd.SetCheckpoint(transform.position);
            }
        }
    }
}
```
코드 오브젝트에 부착하기

Game Director 코드 추가하기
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
    public GameObject player;

    private Vector3? lastCheckpoint = null;

    void Start()
    {
        this.hpGauge = GameObject.Find("hpGauge");
        gameOverPanel.SetActive(false);
    }

    public void SetCheckpoint(Vector3 pos)
    {
        lastCheckpoint = pos;
        Debug.Log("✔ 체크포인트 저장됨: " + pos);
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

    void Respawn()
    {
        Image img = this.hpGauge.GetComponent<Image>();
        img.fillAmount = 1.0f; // 체력 회복
        player.transform.position = (Vector3)lastCheckpoint;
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

![](https://velog.velcdn.com/images/gmldbs3104/post/099a7b58-979d-47cd-9eb6-173720c279d8/image.png)
gameoverpanel 다음과 같이 수정해주고
![](https://velog.velcdn.com/images/gmldbs3104/post/58bfac75-2595-4a19-a2e7-09e46d924d8c/image.png)
onclick 이벤트 수정해주기

그런데 게임 흐름이 gameoverpanel 때문에 끊기는 것 같아서 UI 없이 바로 재시작 되게 gamedirector 코드를 수정했다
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
    public GameObject player;

    private Vector3? lastCheckpoint = null;

    void Start()
    {
        this.hpGauge = GameObject.Find("hpGauge");
        gameOverPanel.SetActive(false);
    }

    public void SetCheckpoint(Vector3 pos)
    {
        lastCheckpoint = pos;
        Debug.Log("✔ 체크포인트 저장됨: " + pos);
    }
    public void DecreaseHp()
    {
        Image img = this.hpGauge.GetComponent<Image>();
        img.fillAmount -= 0.1f;

        if (img.fillAmount <= 0f)
        {
            if (lastCheckpoint != null)
            {
                Debug.Log("💫 체크포인트로 자동 리스폰!");
                Respawn(); // 바로 리스폰
            }
            else
            {
                Debug.Log("☠ 체크포인트 없음, 씬 재시작!");
                RestartGame(); // 씬 재시작
            }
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

    void Respawn()
    {
        Time.timeScale = 1f; // 게임 재개! ← 반드시 필요

        Image img = this.hpGauge.GetComponent<Image>();
        img.fillAmount = 1.0f; // 체력 회복

        player.transform.position = (Vector3)lastCheckpoint;

        Rigidbody2D rb = player.GetComponent<Rigidbody2D>();
        if (rb != null)
        {
            rb.linearVelocity = Vector2.zero;
        }

        gameOverPanel.SetActive(false); // UI 닫기 ← 이것도 꼭!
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

    public void ResumeFromCheckpoint()
    {
        if (lastCheckpoint != null)
        {
            Debug.Log("⏮ 체크포인트에서 이어서 재시작");
            Time.timeScale = 1f;
            gameOverPanel.SetActive(false);

            Image img = this.hpGauge.GetComponent<Image>();
            img.fillAmount = 1.0f;

            player.transform.position = (Vector3)lastCheckpoint;

            Rigidbody2D rb = player.GetComponent<Rigidbody2D>();
            if (rb != null)
            {
                rb.linearVelocity = Vector2.zero;
            }
        }
        else
        {
            Debug.LogWarning("⚠ 체크포인트 없음. 처음부터 재시작");
            RestartGame(); // 체크포인트 없으면 그냥 씬 리로드
        }
    }


}
```
> 그런데 여기서 문제가 발생하였다. 
1. 재시작은 제대로 작동하는데, 체크포인트를 지났을 때는 재시작이 자꾸 죽은 위치에서 되는 것이다. 
2. 리스폰 후 바로 체력이 감소하는 것

리스폰 후 바로 체력 감소하는 것을 고치기 위해서는 무적 시간을 부여해서 해결했고, 플레이어의 죽음을 판단하는 분기를 만들어서 바로 decreaseHp 함수를 호출하지 못하게 했다. 

그런데 체크포인트에서 재시작하게 구현하는게 계속 안된다...ㅜㅜㅜㅜ 이건 어떻게 해결해야 하는지 모르겠다.. 코드상에는 문제가 딱히 없는 것 같은데 어디서 꼬인건지 모르겠네,, 

멘토님께 여쭤보니 코드상으로 작동도 다되고 디버그도 뜨는 상태면 저장은 제대로 되고 있는 상태라고 했다. 그런 후 gamedirector 스크립트 붙어져있는 오브젝트에 player가 제대로 할당되어있는지 확인하라고 하셨는데 
![](https://velog.velcdn.com/images/gmldbs3104/post/f7c446ec-2afd-4b68-8dbf-eef06a6757ce/image.png)
저 Player 부분에 플레이어 오브젝트가 해제되어있었다..!!!!! 다시 연결해주니 제대로 작동하기 시작했다. 

#### 2. Enemy 고치기
> enemycontroller 고쳐보려고 addforce 방식으로 고쳐본건데.. 제대로 안된다. 

```
using UnityEngine;

public class EnemyController : MonoBehaviour
{
    public Transform player;
    public float followRange = 5f;
    public float stopRange = 7f;
    public float moveSpeed = 2f;
    public float stepHeight = 0.3f;
    public LayerMask groundLayer;

    private Rigidbody2D rb;
    private bool isFollowing = false;
    private bool isGrounded = false;

    GameDirector gameDirector;

    void Awake()
    {
        gameDirector = GameObject.FindObjectOfType<GameDirector>();

        if (gameDirector == null)
        {
            Debug.LogError("gameDirector가 연결되지 않았습니다!");
        }
    }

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
        Vector2 origin = (Vector2)transform.position;
        float groundCheckDistance = 0.3f;

        isGrounded = Physics2D.Raycast(origin, Vector2.down, groundCheckDistance, groundLayer);
        Debug.DrawRay(origin, Vector2.down * groundCheckDistance, Color.red); // 디버깅용

        //Debug.Log("isFollowing: " + isFollowing + ", isGrounded: " + isGrounded);

        if (isFollowing && isGrounded)
        {
            float deltaX = player.position.x - transform.position.x;

            if (Mathf.Abs(deltaX) > 0.1f)
            {
                float horizontal = Mathf.Sign(deltaX);
                rb.linearVelocity = new Vector2(horizontal * moveSpeed, rb.linearVelocity.y); // 수정된 부분
            }
            else
            {
                rb.linearVelocity = new Vector2(0, rb.linearVelocity.y);
            }
        }
        else
        {
            rb.linearVelocity = new Vector2(0, rb.linearVelocity.y); // 수정된 부분
        }
    }

    void OnCollisionEnter2D(Collision2D collision)
    {
        if (collision.gameObject.CompareTag("Player"))
        {
            if (gameDirector != null)
            {
                gameDirector.DecreaseHp();
                Debug.Log("플레이어와 충돌! HP 감소");
            }
        }
    }
}

```

그래서 다시 원래 코드로 되돌아 갔다..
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

    GameDirector gameDirector;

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

    void Awake()
    {
        gameDirector = GameObject.FindObjectOfType<GameDirector>();

        if (gameDirector == null)
        {
            Debug.LogError("gameDirector가 연결되지 않았습니다!");
        }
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

    void OnCollisionEnter2D(Collision2D collision)
    {
        if (collision.gameObject.CompareTag("Player"))
        {
            if (gameDirector != null)
            {
                gameDirector.DecreaseHp();
                Debug.Log("플레이어와 충돌! HP 감소");
            }
        }
    }
}
```

> enemy를 날라다니는 컨셉으로 바꿨는데 이러면 또
![](https://velog.velcdn.com/images/gmldbs3104/post/6fd047cd-5227-4c77-88d9-d957049f8f8c/image.png)
이렇게 양쪽에서 적이 밀고 있게 되면 플레이어가 빠져나오지 못하는 문제가 생기게 되었다.

내가 생각한 문제 해결 방식은 플레이어와 적이 충돌하면 적이 뒤로 살짝 밀리게 만들어서 사이에 끼는 문제가 없게 하는것! 
addforce 방식은 자꾸 적용이 제대로 안돼서 물리적으로 뒤로 옮겨주었다. 

수정한 enemycontroller 코드
```
using UnityEngine;
using System.Collections;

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

    GameDirector gameDirector;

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

    void Awake()
    {
        gameDirector = GameObject.FindObjectOfType<GameDirector>();

        if (gameDirector == null)
        {
            Debug.LogError("gameDirector가 연결되지 않았습니다!");
        }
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

    void OnCollisionEnter2D(Collision2D collision)
    {
        if (collision.gameObject.CompareTag("Player"))
        {
            if (gameDirector != null)
            {
                gameDirector.DecreaseHp();
                Debug.Log("플레이어와 충돌! HP 감소");
            }

            // 뒤로 밀리기 (위치 이동 방식)
            Vector2 pushDirection = (rb.position - (Vector2)collision.transform.position).normalized;
            float pushDistance = 0.5f;

            rb.position += pushDirection * pushDistance;

            // 일정 시간 동안 멈추도록 isFollowing 잠시 꺼주기 (선택적)
            StartCoroutine(StopFollowingTemporarily());
        }
    }

    // 적이 밀린 후 다시 추적하도록 딜레이 추가
    IEnumerator StopFollowingTemporarily()
    {
        isFollowing = false;
        yield return new WaitForSeconds(0.5f); // 0.5초 멈춤
        isFollowing = true;
    }


}
```

>멘토님께서 얘기해주신 내용으로는 지금은 vector2로 바로 포지션 차이 계산해서 비교하기 때문에 날아다니는 것이라고 하였다. 지금 코드 대신에 플레이어랑 x좌표를 비교해서 좌인지 우인지 판단하게 하고, 그 다음 타일 높이를 이동하고 싶으면 enemy 앞에 짧게 ray를 쏴서 벽인지 판단하게 한 후, 점프시키는 방향으로 수정을 해보라고 하셨다. 


#### 3. 추가화면 구현하기
메인메뉴 화면 -> 스테이지 버튼, 타이틀, 게임 종료하기 버튼 
스테이지 화면 -> 스테이지 버튼(1, 2, 3), 뒤로 돌아가기 버튼
스테이지 버튼 누르면 게임 플레이 씬으로 넘어가게, 그리고 게임 시작했을때 setting 버튼 누르면 스테이지 화면으로 되돌아갈 수 있는 버튼 추가하기


**메인메뉴 화면**
![](https://velog.velcdn.com/images/gmldbs3104/post/002cb2e3-42bd-4899-aaff-04cec647b940/image.png)
메인메뉴 씬 생성한 뒤 다음과 같이 버튼 배치함 
위에는 나중에 시간이 날 때 타이틀 만들어서 붙일 예정 

MainMenuController 스크립트 생성 후, 버튼에 기능 부여
```
using UnityEngine;
using UnityEngine.SceneManagement;

public class MainMenuController : MonoBehaviour
{
    public void StartGame()
    {
        SceneManager.LoadScene("Stage"); // "Stage"는 씬 이름 그대로 입력
    }

    public void QuitGame()
    {
        Debug.Log("게임 종료");
        Application.Quit();

        // 에디터에서는 종료되지 않으므로 확인용 로그
#if UNITY_EDITOR
        UnityEditor.EditorApplication.isPlaying = false;
#endif
    }
}

```

빈 오브젝트 생성 -> MainMenuManager로 설정한 후에 스크립트 드래그드랍
각 버튼 onclick 오브젝트에 드래그드랍 한후에  
quitbutton은 quitgame 함수 연결하고, stage 버튼에는 startgame 함수 연결하기


**스테이지화면** 
![](https://velog.velcdn.com/images/gmldbs3104/post/b3497603-f4ab-4ddb-b984-91892d9fcfe2/image.png)
다음처럼 배치한 후 컨트롤러 스크립트 작성
```
using UnityEngine;
using UnityEngine.SceneManagement;

public class StageController : MonoBehaviour
{
    // 이 함수는 Level 버튼들에 직접 씬 이름을 넘겨줌
    public void LoadLevel(string levelName)
    {
        SceneManager.LoadScene(levelName);
    }

    public void GoToMainMenu()
    {
        SceneManager.LoadScene("MainMenu");
    }
}
```

위에 처럼 연결 반복

![](https://velog.velcdn.com/images/gmldbs3104/post/a5df53fc-9202-4d25-b94c-b47d69f2267f/image.png)
모든 UI에 스테이지로 돌아갈 수 있는 버튼을 추가해줬다. 

그런데 여기서 흐름이 어색해지는 것 같아서 Game Clear 라는 씬을 따로 만드는 대신에 각 레벨에 GameClearPanel이라는 UI를 추가하는 방향으로 수정했다. 
PlayerController에서 Goal과 닿으면 씬 로드를 하는 것에서 Panel을 active하게 바꾸는 것으로 바꾸었다. 

```
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement; // 씬 전환을 위해 필요

public class PlayerController : MonoBehaviour
{
    Rigidbody2D rigid2D;
    Animator animator;
    GameDirector gameDirector;  // GameDirector 참조 변수 추가

    float jumpForce = 6.0f;
    float walkForce = 40.0f;
    float maxWalkSpeed = 3.0f;

    int jumpCount = 0;
    int maxJumpCount = 2;

    bool isInvincible = false;
    float invincibleTime = 2.0f;

    public GameObject gameClearPanel;

    void Start()
    {
        this.rigid2D = GetComponent<Rigidbody2D>();
        this.animator = GetComponent<Animator>();
        // 씬에서 GameDirector 오브젝트 찾아서 참조 저장
        this.gameDirector = GameObject.FindObjectOfType<GameDirector>();
    }

    void Update()
    {
        // 점프
        if (Input.GetKeyDown(KeyCode.Space) && jumpCount < maxJumpCount)
        {
            rigid2D.linearVelocity = new Vector2(rigid2D.linearVelocity.x, 0);
            rigid2D.AddForce(Vector2.up * jumpForce, ForceMode2D.Impulse);
            jumpCount++;
            animator.SetInteger("jumpCount", jumpCount);
        }

        // 좌우 이동
        int key = 0;
        if (Input.GetKey(KeyCode.RightArrow)) key = 1;
        if (Input.GetKey(KeyCode.LeftArrow)) key = -1;

        float speedX = Mathf.Abs(rigid2D.linearVelocity.x);

        if (speedX < maxWalkSpeed)
        {
            rigid2D.AddForce(Vector2.right * key * walkForce);
        }

        if (key != 0)
        {
            transform.localScale = new Vector3(key * 3, 3, 3);
            animator.SetBool("isWalking", true);
        }
        else
        {
            animator.SetBool("isWalking", false);
        }
    }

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

        if (other.gameObject.CompareTag("Goal"))
        {
            if (gameClearPanel != null)
            {
                gameClearPanel.SetActive(true);
                Time.timeScale = 0f; // 게임 정지
            }
        }
    }
    
    IEnumerator InvincibleCoroutine()
    {
        isInvincible = true;
        yield return new WaitForSeconds(invincibleTime);
        isInvincible = false;
    }

}
```
