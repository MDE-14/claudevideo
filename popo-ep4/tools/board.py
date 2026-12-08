"""Storyboard sheet: python tools/board.py stills storyboard.jpg"""
import sys
from PIL import Image, ImageDraw, ImageFont
P = [
 ('t_1.5.jpg', '#1  0-3s  따라가는 카메라', '이미 날고 있는 날다람쥐 "슈우웅~"\n날다람쥐: 보세요! 저 날고 있어요~!'),
 ('t_2.6.jpg', '#1  (착지 직전)', '점점 내려가서… 유칼 머리로'),
 ('t_4.2.jpg', '#2  3-5.3s  미디엄', '자는 유칼 머리 위에 폭! 착지\n유칼 이름표 첫 등장 / 유칼: 쿨…'),
 ('t_6.3.jpg', '#3  5.3-7.5s  미디엄', '룽지: 뀨… 그건 떨어진 거 아니야?'),
 ('t_9.0.jpg', '#4  7.5-10.5s  클로즈업', '유칼 머리 위에 엎드려 시무룩\n날다람쥐: 날지는 못해요…'),
 ('t_12.0.jpg', '#5  10.5-14s  도감 탑뷰', '도감 "날다람쥐" + 정보 카드\n날갯짓 대신 비막으로 미끄러져요'),
 ('t_16.0.jpg', '#6  14-17.5s  투샷', '포포가 이름을 지어줌\n포포: 슈웅~ 잘 미끄러지네! 오늘부터 넌 슈웅!'),
 ('t_18.8.jpg', '#7  17.5-20.5s  와이드', '회원 No.4 배지 받고 다시 도전\n이번엔 멋지게 활공! 슈웅: 해냈다!'),
 ('t_22.0.jpg', '#8  20.5-23.5s  투샷', '포포 머리 위에 착지한 슈웅, EP.4 배지\n슈웅: 다음 억울한 동물은 누구?!'),
]
d, out = sys.argv[1], sys.argv[2]
F1 = ImageFont.truetype('fonts/NanumSquareRoundEB.ttf', 26); F2 = ImageFont.truetype('fonts/NanumSquareRoundB.ttf', 22); FT = ImageFont.truetype('fonts/NanumSquareRoundEB.ttf', 40)
w, h, cap, cols = 400, 711, 104, 4
rows = (len(P) + cols - 1) // cols
S = Image.new('RGB', (cols * w + (cols + 1) * 16, 92 + rows * (h + cap + 16)), (246, 234, 214)); g = ImageDraw.Draw(S)
g.text((20, 26), '억울한 이름 협회 EP.4 - 날다람쥐 슈웅 「이름은 날다람쥐인데, 날지는 못해요」', font=FT, fill=(58, 29, 16))
for k, (f, a, b) in enumerate(P):
    x = 16 + (k % cols) * (w + 16); y = 92 + (k // cols) * (h + cap + 16)
    S.paste(Image.open(f'{d}/{f}').convert('RGB').resize((w, h)), (x, y)); g.rectangle([x, y, x + w - 1, y + h - 1], outline=(168, 119, 78), width=3)
    g.text((x + 4, y + h + 8), a, font=F1, fill=(150, 100, 60)); g.multiline_text((x + 4, y + h + 44), b, font=F2, fill=(58, 29, 16), spacing=4)
S.save(out, quality=90); print(out, S.size)
