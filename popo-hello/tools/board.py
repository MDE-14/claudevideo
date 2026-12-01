"""Storyboard sheet with Korean captions: python tools/board.py out.jpg"""
import sys
from PIL import Image, ImageDraw, ImageFont
P = [
 ('t_1.0.jpg', '#1  0.0-2.9s\n풀 페이지\n고정', '그림책 속, 색칠 안 된 포포가 쿨쿨.\n귀가 쫑긋! (훅)'),
 ('t_5.2.jpg', '#2  2.9-6.4s\n미디엄\n천천히 줌인', '크레용이 포포를 색칠하면\n눈을 반짝 뜬다'),
 ('t_8.5.jpg', '#3  6.4-9.0s\n클로즈업\n고정', '액자 선 밖으로 발끝을 살짝...\n우리를 보고 "?"'),
 ('t_9.3.jpg', '#4a 9.0-9.6s\n클로즈업', '폴짝 뛰기 전 웅크리기'),
 ('t_10.5.jpg', '#4b 9.6-11.4s\n와이드\n줌아웃', '책 밖으로 점프! 날아오며\n점점 커진다 (시그니처 컷)'),
 ('t_13.6.jpg', '#5  11.4-14.8s\n미디엄 클로즈\n고정', '착지 > 털 털기 > 부끄\n자막: 어...? 누구야?'),
 ('t_16.4.jpg', '#6  14.8-18.4s\n클로즈\n살짝 줌인', '손 흔들며 인사\n자막: 안녕! 나는 포포야!'),
 ('t_20.8.jpg', '#7  18.4-22.0s\n미디엄\n고정', '장밋빛 물감이 숨은 하트를 드러냄\n자막: 만나서 반가워! + 제목 "포포"'),
]
d = sys.argv[1]; out = sys.argv[2]
F1 = ImageFont.truetype('fonts/gaegu_Gaegu-Bold.ttf', 30); F2 = ImageFont.truetype('fonts/gaegu_Gaegu-Regular.ttf', 28); FT = ImageFont.truetype('fonts/gaegu_Gaegu-Bold.ttf', 46)
w, h, cap, cols = 400, 711, 170, 4
rows = (len(P) + cols - 1) // cols
S = Image.new('RGB', (cols * w + (cols + 1) * 20, 110 + rows * (h + cap + 20)), (244, 239, 227)); g = ImageDraw.Draw(S)
g.text((24, 24), '포포, 첫 인사 - 스토리보드  (1080x1920, 22초, 나레이션 없이 자막+음악)', font=FT, fill=(75, 47, 63))
for k, (f, a, b) in enumerate(P):
    x = 20 + (k % cols) * (w + 20); y = 110 + (k // cols) * (h + cap + 20)
    S.paste(Image.open(f'{d}/{f}').convert('RGB').resize((w, h)), (x, y))
    g.rectangle([x, y, x + w - 1, y + h - 1], outline=(75, 47, 63), width=2)
    g.multiline_text((x + 4, y + h + 6), a, font=F1, fill=(75, 47, 63), spacing=0); g.multiline_text((x + 4, y + h + 94), b, font=F2, fill=(90, 70, 80), spacing=2)
S.save(out, quality=90); print(out, S.size)
