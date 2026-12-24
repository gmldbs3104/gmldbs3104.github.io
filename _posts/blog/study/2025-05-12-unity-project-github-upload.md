---
title: "[Unity] GitHub에 Unity 프로젝트 올리는 방법"
date: 2025-05-12 16:51:21 +0900
categories: [study]
tags: ["Unity 스터디"]
paper_review: false
summary: "프로젝트를 깃에서 관리해보자"
---

### GitHub에 레포지토리 만들기
![](https://velog.velcdn.com/images/gmldbs3104/post/3b992dc0-59c3-406f-9bb3-4b0485655730/image.png)
오른쪽 상단에 위치한 +을 누른 후 New repository 클릭

![](https://velog.velcdn.com/images/gmldbs3104/post/70ef7958-11a5-4eda-9404-d0fb62979cca/image.png)
Repository name에 원하는 이름 입력
Public/Private 중 선택
README 파일은 일종의 설명서? 같은 건데 선택사항임
![](https://velog.velcdn.com/images/gmldbs3104/post/d1281c88-fb98-4118-8594-230b32740cee/image.png)
Create repository 클릭하여 레포지토리 생성


### 프로젝트 폴더에 Git 설정하기
![](https://velog.velcdn.com/images/gmldbs3104/post/257e43ea-3992-46b5-a005-f3f82c3966f5/image.png)
유니티 프로젝트가 폴더를 연 후 우클릭 한 다음 Open Git Bash here 누르기

```
git init

```
![](https://velog.velcdn.com/images/gmldbs3104/post/37f781b1-3ff5-4f7b-afdd-45622bcdb78e/image.png)
-> Git이 이 폴더를 Git 저장소로 인식하게 만들어 줌

**.gitignore 파일 만들기**
![](https://velog.velcdn.com/images/gmldbs3104/post/8605250e-30d5-48ee-9559-22a5b284882a/image.png)

- gitignore 파일은 불필요한 파일이 안올라가게 해줌
- 메모장에 복사넣기 한 후 확장자를 .gitignore로 바꿔주기
* 이때 주의할 점은 확장자가 .gitignore이어야 함 .gitignore.docx 이러면 안됨

```
# Unity 불필요 파일/폴더 무시
[Ll]ibrary/
[Tt]emp/
[Oo]bj/
[Bb]uild/
[Bb]uilds/
[Ll]ogs/
[Mm]emoryCaptures/
sysinfo.txt

# 사용자 설정/IDE
.vs/
*.csproj
*.sln
*.user
*.unityproj

# OS 관련
.DS_Store
Thumbs.db

# Unity Collaborate
.collab/

# 기타
*.pidb
*.booproj
*.svd
*.userprefs
*.tmproj
```

**GitHub 레포지토리를 원격 레포지토리로 연결***
![](https://velog.velcdn.com/images/gmldbs3104/post/942bb859-7c36-4730-b552-4a80e7621693/image.png)

```
git remote add origin https://github.com/아이디/레포이름.git
```
![](https://velog.velcdn.com/images/gmldbs3104/post/3447ecd5-23a4-4785-ba7d-a3e8af84be9e/image.png)

레포지토리 주소는 초록색 code 버튼을 눌러 복사할 수 있다.  

**브랜치 만들기**
![](https://velog.velcdn.com/images/gmldbs3104/post/bf2bb706-352a-485b-9059-363b7b6ba13e/image.png)

```
git checkout -b 브랜치 이름
```

### 프로젝트 업로드 하기 
![](https://velog.velcdn.com/images/gmldbs3104/post/9200bd8b-92e7-41b6-9610-525a394e2d01/image.png)
![](https://velog.velcdn.com/images/gmldbs3104/post/79563aa6-5aef-4f64-932a-e990c0e3c569/image.png)
![](https://velog.velcdn.com/images/gmldbs3104/post/cddd0d18-39f9-4501-8573-e7672d7774ed/image.png)

**처음**
```
git add .
git commit -m "표시할 내용(주로 어떤걸 커밋했는지 간략한 설명을 적음)"
git push -u origin 브랜치 이름
```

**이후**
```
git add .
git commit -m "설명" 
git push
```
또는 문제가 발생할 경우 
```
rm -rf "파일경로.git"
git add .
git commit -m "설명"
git push origin 브랜치이름
```
을 하여 브랜치에 올라가 있는 내용을 삭제한 후 전체를 올린다. 이때 주의할 점은 내용을 삭제하게 되면 로그도 같이 삭제된다는 것이다.   
![](https://velog.velcdn.com/images/gmldbs3104/post/1024a1c2-b8fe-4d52-b2fc-84e2a1a0e894/image.png)
다음과 같이 잘 생성된 것을 확인할 수 있다. 
