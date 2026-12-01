"""Storyboard sheet: python tools/board.py stills storyboard.jpg"""
import sys
from PIL import Image, ImageDraw, ImageFont
P = [
 ('t_1.5.jpg', '#1  0.0-3.0s  탑뷰 와이드\n천천히 이동', '동물 도감 "판다" 페이지.\n책이 들썩들썩 (훅)'),
 ('t_3.6.jpg', '#2  3.0-5.5s  로우 와이드\n고정', '포포가 책 가운데서 뽁! 튀어나옴\n종이 조각이 팡'),
 ('t_4.7.jpg', '#2  (착지)', '착지해서 몸을 부르르, 꼬리 살랑'),
 ('t_7.0.jpg', '#3  5.5-9.0s  미디엄\n살짝 줌인', '손 흔들며 인사, 이름표 "판다"\n자막: 안녕! 나는 포포야.'),
 ('t_11.2.jpg', '#4  9.0-13.0s  하이앵글\n고정', '판다 그림을 가리키며 억울한 얼굴\n자막 + 정보: 1825년, 먼저 판다!'),
 ('t_14.8.jpg', '#5  13.0-16.0s  클로즈\n고정', '"레서" 스티커가 날아와 철썩!\n화난 얼굴, 꼬리 빵빵'),
 ('t_18.0.jpg', '#6  16.0-19.5s  와이드\n크레인 업', '책에서 협회 간판이 팝업!\n뿌듯하게 콩콩 / 자막: 그래서 만들었어!'),
 ('t_21.0.jpg', '#7  19.5-23.0s  와이드\n고정', '양손 흔들며 마무리, EP.1 배지\n자막: 너의 억울한 이름도 알려줘!'),
]
d, out = sys.argv[1], sys.argv[2]
F1 = ImageFont.truetype('fonts/Jua-Regular.ttf', 28); F2 = ImageFont.truetype('fonts/Jua-Regular.ttf', 24); FT = ImageFont.truetype('fonts/Jua-Regular.ttf', 44)
w, h, cap, cols = 400, 711, 150, 4
rows = (len(P) + cols - 1) // cols
S = Image.new('RGB', (cols * w + (cols + 1) * 20, 100 + rows * (h + cap + 20)), (246, 234, 214)); g = ImageDraw.Draw(S)
g.text((24, 26), '억울한 이름 협회 EP.1 - 포포의 첫 인사  (1080x1920, 23초, 자막+음악)', font=FT, fill=(58, 29, 16))
for k, (f, a, b) in enumerate(P):
    x = 20 + (k % cols) * (w + 20); y = 100 + (k // cols) * (h + cap + 20)
    S.paste(Image.open(f'{d}/{f}').convert('RGB').resize((w, h)), (x, y)); g.rectangle([x, y, x + w - 1, y + h - 1], outline=(196, 85, 43), width=3)
    g.multiline_text((x + 4, y + h + 8), a, font=F1, fill=(196, 85, 43), spacing=2); g.multiline_text((x + 4, y + h + 76), b, font=F2, fill=(58, 29, 16), spacing=3)
S.save(out, quality=90); print(out, S.size)
