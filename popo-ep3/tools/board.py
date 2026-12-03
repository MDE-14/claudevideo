"""Storyboard sheet: python tools/board.py stills storyboard.jpg"""
import sys
from PIL import Image, ImageDraw, ImageFont
P = [
 ('t_1.6.jpg', '#1  0-3s  미디엄', '"KOALA BEAR" 라벨 붙은 작은 털뭉치\n룽지: 곰 인형이다! 뀨잇! (옆에서 와락)'),
 ('t_4.4.jpg', '#2  3-5.6s  클로즈업', '졸린 눈을 반쯤 뜬 코알라\n코알라: 저… 곰 아닌데요…'),
 ('t_7.2.jpg', '#3  5.6-9s  탑뷰', '도감 "곰과" 페이지 (1화 판다)\n포포: 곰이 아니면… 어디 있지?'),
 ('t_10.4.jpg', '#4  9-11.7s  탑뷰 와이드', '페이지 휙! "유대류 · 코알라"\n포포: 캥거루 친구였구나!'),
 ('t_12.9.jpg', '#5  11.7-13.3s  페이지 접사', '영어 이름 "Koala bear"\n"bear"에 빨간 밑줄 → "= 곰", !?'),
 ('t_13.8.jpg', '#6  13.3-15.2s  클로즈업', '눈 동그래진 코알라\n코알라: 근데… 제 영어 이름엔 곰이 있어요…'),
 ('t_17.8.jpg', '#7  15.2-19.6s  클로즈업', '정보 카드 + 꾸벅꾸벅 잠듦\n코알라: 억울해… 쿨…'),
 ('t_22.0.jpg', '#8  19.6-23.5s  투샷', '자는 코알라에 회원 No.3 배지\n룽지도 기대서 잠듦 / 포포: 쉿…'),
]
d, out = sys.argv[1], sys.argv[2]
F1 = ImageFont.truetype('fonts/NanumSquareRoundEB.ttf', 26); F2 = ImageFont.truetype('fonts/NanumSquareRoundB.ttf', 22); FT = ImageFont.truetype('fonts/NanumSquareRoundEB.ttf', 40)
w, h, cap, cols = 400, 711, 104, 4
rows = (len(P) + cols - 1) // cols
S = Image.new('RGB', (cols * w + (cols + 1) * 16, 92 + rows * (h + cap + 16)), (246, 234, 214)); g = ImageDraw.Draw(S)
g.text((20, 26), '억울한 이름 협회 EP.3 - 코알라 「제 영어 이름엔 곰이 있어요…」 (1080x1920, 23.5초)', font=FT, fill=(58, 29, 16))
for k, (f, a, b) in enumerate(P):
    x = 16 + (k % cols) * (w + 16); y = 92 + (k // cols) * (h + cap + 16)
    S.paste(Image.open(f'{d}/{f}').convert('RGB').resize((w, h)), (x, y)); g.rectangle([x, y, x + w - 1, y + h - 1], outline=(143, 153, 173), width=3)
    g.text((x + 4, y + h + 8), a, font=F1, fill=(110, 120, 145)); g.multiline_text((x + 4, y + h + 44), b, font=F2, fill=(58, 29, 16), spacing=4)
S.save(out, quality=90); print(out, S.size)
