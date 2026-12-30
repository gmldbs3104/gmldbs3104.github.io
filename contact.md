---
layout: page
title: Contact
subtitle: 편한 방법으로 연락 주세요
permalink: /contact/
sidebar: false
description: "연락처 및 소셜 링크"
---

새로운 일, 협업 제안, 글에 대한 피드백 모두 환영합니다.
보통 평일 기준 하루 안에 답장합니다.

<div class="contact-grid">
  <a class="contact-card" href="mailto:{{ site.author.email }}">
    <h3>{% include icon.html name="mail" %}Email</h3>
    <p>{{ site.author.email }}</p>
  </a>
  <a class="contact-card" href="https://github.com/{{ site.social.github }}" rel="me noopener">
    <h3>{% include icon.html name="github" %}GitHub</h3>
    <p>{{ site.social.github }}</p>
  </a>
  <a class="contact-card" href="https://www.linkedin.com/in/{{ site.social.linkedin }}/" rel="me noopener">
    <h3>{% include icon.html name="linkedin" %}LinkedIn</h3>
    <p>{{ site.author.name }}</p>
  </a>
</div>

## Location

<div class="location">
  <div class="location-info">
    <p class="location-place"><strong>동국대학교 신공학관 5층 5115호</strong><br>NOSLab</p>
    <p class="location-address">서울특별시 중구 필동로1길 30</p>
    <p class="location-links">
      <a href="https://map.naver.com/p/search/%EB%8F%99%EA%B5%AD%EB%8C%80%ED%95%99%EA%B5%90%20%EC%8B%A0%EA%B3%B5%ED%95%99%EA%B4%80" rel="noopener" target="_blank">네이버 지도</a>
      <a href="https://map.kakao.com/?q=%EB%8F%99%EA%B5%AD%EB%8C%80%ED%95%99%EA%B5%90%20%EC%8B%A0%EA%B3%B5%ED%95%99%EA%B4%80" rel="noopener" target="_blank">카카오맵</a>
      <a href="https://www.google.com/maps/search/?api=1&amp;query=%EB%8F%99%EA%B5%AD%EB%8C%80%ED%95%99%EA%B5%90%20%EC%8B%A0%EA%B3%B5%ED%95%99%EA%B4%80" rel="noopener" target="_blank">Google 지도</a>
    </p>
  </div>
  <iframe class="location-map"
          src="https://maps.google.com/maps?q=%EB%8F%99%EA%B5%AD%EB%8C%80%ED%95%99%EA%B5%90%20%EC%8B%A0%EA%B3%B5%ED%95%99%EA%B4%80&amp;z=17&amp;output=embed"
          title="동국대학교 신공학관 위치 지도"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"></iframe>
</div>
