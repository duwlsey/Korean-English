# 한국어 & English

## 윈도우 노트북에서 수업 시작하기

1. 노트북에 [Node.js LTS](https://nodejs.org/en/download)와 [Ollama](https://ollama.com/download/windows)를 설치합니다.
2. 앱 압축 파일을 모두 풀고, 풀린 폴더에서 `Start-Classroom.cmd`를 더블클릭합니다. 처음에는 모델을 자동으로 내려받습니다.
3. 노트북과 태블릿을 같은 교실 Wi-Fi에 연결합니다. 교사용 노트북에서 [학생 접속 QR](http://127.0.0.1:4173/teacher)을 열고 Wi-Fi 항목의 QR을 학생에게 보여 줍니다.
4. 미리 인쇄한 [공용 QR 입장 링크](https://duwlsey.github.io/Korean-English/classroom.html)를 사용한다면 Wi-Fi 항목의 교실 번호를 알려 주세요. 학생이 QR을 찍고 번호를 입력하면 노트북에 접속합니다. 화면의 **Wi-Fi 바로 접속** QR로도 접속할 수 있습니다.
5. 수업 중에는 실행 창을 열어 두고, 노트북이 절전 모드에 들어가지 않도록 합니다. 노트북의 Wi-Fi나 주소가 바뀌면 교사용 QR 페이지를 새로 고쳐 현재 QR을 사용합니다.

## 미리보기

`index.html`이나 [GitHub Pages](https://duwlsey.github.io/Korean-English/)를 열면 기본 예문으로 연습할 수 있습니다. 저장한 문장 쌍은 사용하는 브라우저에 보관됩니다.

## 교실에서 사용하기

교사용 PC에서 Node.js 22 이상과 [Ollama](https://ollama.com/download/windows)를 준비합니다. 이 폴더의 `.runtime`에 포터블 Ollama가 있으면 스크립트가 그 파일을 사용합니다. 최초 한 번은 아래 명령으로 기본 모델 `qwen3:4b`를 내려받고 앱을 엽니다.

```powershell
.\start-classroom.ps1 -InstallModel -Classroom
```

같은 교실 네트워크에 연결된 태블릿에서 교사용 PC의 IP 주소와 포트 4173으로 접속합니다. 예를 들어 PC 주소가 192.168.0.10이면 `http://192.168.0.10:4173`입니다. 각 태블릿의 문장 목록은 해당 브라우저에 저장됩니다.

이후에는 `.\start-classroom.ps1 -Classroom`으로 시작합니다. 교사용 PC에서만 확인할 때는 `-Classroom`을 빼고 `http://127.0.0.1:4173`으로 접속합니다.

기본 표현 범위를 벗어난 문장은 교사용 PC의 모델이 띄어쓰기와 맞춤법을 먼저 교정합니다. 교정본으로 영어 문장을 만든 뒤, 그 영어 문장과 같은 순서로 한국어 블록을 표시합니다. 브라우저에서 `index.html`을 파일로 직접 열면 기본 예문만 사용할 수 있습니다.

다른 로컬 모델을 쓰려면 실행 전에 `$env:CLASSROOM_MODEL`에 설치된 모델 이름을 지정합니다.

## 학생 태블릿이 연결되지 않을 때

앱을 실행하고 교사용 QR 페이지에 표시된 Wi-Fi 주소가 현재 연결과 일치하는지 확인합니다. 새 노트북에서 설정할 때는 Windows 방화벽에서 Node.js의 TCP 4173을 같은 Wi-Fi 기기에 허용해야 합니다. 학교 Wi-Fi가 연결된 기기끼리의 통신을 차단하면 학교 네트워크 담당자에게 기기 간 통신이 허용되는 연결을 확인합니다.

학생이 입력한 새 문장은 교사용 노트북의 Ollama가 처리합니다. 수업 전에 실제 학생 태블릿에서 새 문장을 입력해 봅니다. 예를 들어 `민지는 나무를 심었다.`의 영어 말 순서는 `민지는 → 심었다 → 나무를`입니다.
