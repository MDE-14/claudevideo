"""Storyboard sheet: python tools/board.py stills storyboard.jpg"""
import sys
from PIL import Image, ImageDraw, ImageFont
P = [
 ('t_1.0.jpg', '#1  0-2s  클로즈업', '볼 빵빵 기니피그 "뀨잇!"\n자막: 저 돼지 아니에요!'),
 ('t_3.6.jpg', '#2  2-5s  미디엄 투샷', '협회 간판 앞, 신청서 No.2\n포포: 다음 분~!'),
 ('t_6.8.jpg', '#3  5-9s  하이앵글', '돼지 사진 보고 "꿀꿀?"\n하려다 "뀨잇!!"'),
 ('t_8.2.jpg', '#3  (정보 카드)', '돼지가 아니라 설치류!\n자막: 햄스터 친구예요!'),
 ('t_10.3.jpg', '#4  9-14s  클로즈업', '이름표에서 "피그"를 뜯어냄'),
 ('t_13.0.jpg', '#4  (빈 이름표)', '"기니"도 떼서 텅 빈 이름표\n자막: 저는 누구죠?'),
 ('t_15.3.jpg', '#5  14-17s  미디엄', '포포가 크레용으로 "뀨뀨" 써줌\n포포: 오늘부터 넌 뀨뀨야!'),
 ('t_18.4.jpg', '#6  17-20s  와이드', '승인 도장 쾅! 회원 No.2 배지\n뀨뀨 팝콘 점프'),
 ('t_21.0.jpg', '#7  20-23s  와이드', '둘이 손 흔들기, EP.2 배지\n뀨뀨: 다음 억울한 동물은 누구?!'),
]
d, out = sys.argv[1], sys.argv[2]
F1 = ImageFont.truetype('fonts/NanumSquareRoundEB.ttf', 24); F2 = ImageFont.truetype('fonts/NanumSquareRoundB.ttf', 20); FT = ImageFont.truetype('fonts/NanumSquareRoundEB.ttf', 38)
w, h, cap, cols = 320, 569, 96, 5
rows = (len(P) + cols - 1) // cols
S = Image.new('RGB', (cols * w + (cols + 1) * 16, 90 + rows * (h + cap + 16)), (246, 234, 214)); g = ImageDraw.Draw(S)
g.text((20, 26), '억울한 이름 협회 EP.2 - 뀨뀨 「저는 돼지도 기니도 아니에요」 (1080x1920, 23초)', font=FT, fill=(58, 29, 16))
for k, (f, a, b) in enumerate(P):
    x = 16 + (k % cols) * (w + 16); y = 90 + (k // cols) * (h + cap + 16)
    S.paste(Image.open(f'{d}/{f}').convert('RGB').resize((w, h)), (x, y)); g.rectangle([x, y, x + w - 1, y + h - 1], outline=(232, 128, 106), width=3)
    g.text((x + 4, y + h + 8), a, font=F1, fill=(196, 85, 43)); g.multiline_text((x + 4, y + h + 42), b, font=F2, fill=(58, 29, 16), spacing=4)
S.save(out, quality=90); print(out, S.size)
