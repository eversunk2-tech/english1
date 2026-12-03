# 홍보 영상 편집 도구

사용자가 녹화한 플레이 영상에서 왼쪽 아래 카메라 창 속 사람을 **실루엣 모양 그대로** 가리고, 소개 글을 넣어 가로 영상과 GIF를 만든다. 모두 이 맥 안에서만 처리한다(ffmpeg, Python PIL, 맥 Vision). 추가 설치는 필요 없다.

창 위치 값(`BIG`, `SMALL`)은 3012×1648 녹화에 맞춰져 있다. 다른 크기로 녹화하면 값을 다시 재야 한다.

## 순서 (작업 폴더는 임시 폴더를 권장)

```bash
# 1) 카메라 창만 잘라내기
python3 extract_crops.py "$HOME/Desktop/홍보 영상 녹화.mov" crops

# 2) 사람 영역 마스크 (Vision)
swiftc -O segment.swift -o segment
./segment crops masks

# 3) 영상 만들기 (--check: 확인용 프레임 저장 폴더, 선택)
python3 make_promo.py "$HOME/Desktop/홍보 영상 녹화.mov" out.mp4 --masks masks --check check

# 4) GIF (앞 표지 3.5초 + 페이드 빼고 3.9초부터)
ffmpeg -ss 3.9 -i out.mp4 -vf "fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=192:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" -loop 0 out.gif
```

## 꼭 지킬 것

- 결과를 건네기 전에 창이 보이는 프레임을 모두 눈으로 확인한다. 얼굴이나 옷이 보이면 안 된다.
- 원본 녹화, 잘라낸 프레임, 마스크는 git에 올리지 않는다(얼굴이 그대로 있다).
