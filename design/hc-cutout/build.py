"""Builds HC Cutout, Harshit's hand-cut display font, from the two alphabet sheets in this folder.

    python design/hc-cutout/build.py      (needs opencv-python, numpy, fonttools)

Writes public/fonts/HCCutout-Regular.ttf and .woff. Each letter is traced as a polygon, both sheets
share one scale so the hand-cut size differences survive, and each row sits on its own baseline.
"""
import os, io, cv2, numpy as np, statistics as stt
from PIL import Image, ImageDraw, ImageFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

HERE=os.path.dirname(os.path.abspath(__file__))
OUT=os.path.join(HERE,'..','..','public','fonts')
UPM=1000
def components(path):
    im=cv2.imread(path,cv2.IMREAD_GRAYSCALE); b=(im<128).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(b,8)
    return b,lab,[dict(id=i,x=st[i][0],y=st[i][1],w=st[i][2],h=st[i][3],a=st[i][4]) for i in range(1,n) if st[i][4]>200]

def rows_of(comps,bands):
    rows=[[] for _ in bands]
    for c in comps:
        cy=c['y']+c['h']/2
        for k,(a,b) in enumerate(bands):
            if a<=cy<b: rows[k].append(c); break
    out=[]
    for r in rows:
        r.sort(key=lambda c:c['x']); groups=[]
        for c in r:   # merge components that overlap horizontally (i/j dots)
            if groups and c['x'] < groups[-1][-1]['x']+groups[-1][-1]['w']-5: groups[-1].append(c)
            else: groups.append([c])
        out.append(groups)
    return out

def contours(lab,group,eps):
    return mask_contours(np.isin(lab,[c['id'] for c in group]).astype(np.uint8)*255,eps)

def mask_contours(mask,eps):
    cs,hier=cv2.findContours(mask,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    res=[]
    for k,c in enumerate(cs):
        p=cv2.approxPolyDP(c,eps,True)[:,0,:]
        if len(p)>=3: res.append((p.astype(float),hier[0][k][3]==-1))
    return res

S=700/430.0   # px -> units; uppercase letters are ~430px tall on the sheet
glyphs={}     # name -> (unicode, contours in units, advance)
SB=38
def add(name,uni,conts,baseline_px):
    xs=np.concatenate([p[:,0] for p,_ in conts]); x0=xs.min()
    out=[]
    for p,outer in conts:
        q=np.stack([(p[:,0]-x0)*S+SB,(baseline_px-p[:,1])*S],1).round().astype(int)
        area=0.5*np.sum(q[:,0]*np.roll(q[:,1],-1)-np.roll(q[:,0],-1)*q[:,1])
        # TrueType: outer contours clockwise (negative area in y-up), holes counter-clockwise
        if (outer and area>0) or (not outer and area<0): q=q[::-1]
        out.append([tuple(map(int,v)) for v in q])
    w=(xs.max()-x0)*S
    glyphs[name]=(uni,out,int(round(w+2*SB)))

DESC=set('gjpqyQ')
def sheet(path,letters,bands):
    b,lab,comps=components(path)
    rows=rows_of([c for c in comps if c['h']>150 or c['w']>60 and c['h']>60],bands)
    sparkles=[]
    i=0
    for r in rows:
        letter_groups=[g for g in r if max(c['h'] for c in g)>250]
        sparkles+= [g for g in r if max(c['h'] for c in g)<=250 and max(c['h'] for c in g)>100]
        names=letters[i:i+len(letter_groups)]; i+=len(letter_groups)
        bottoms=[max(c['y']+c['h'] for c in g) for g,n in zip(letter_groups,names) if n not in DESC]
        base=stt.median(bottoms)
        for g,n in zip(letter_groups,names):
            add(n,ord(n),contours(lab,g,1.2),base)
    assert i==26,(path,i)
    return lab,sparkles

U='ABCDEFGHIJKLMNOPQRSTUVWXYZ'; L='abcdefghijklmnopqrstuvwxyz'
lab,sp=sheet(os.path.join(HERE,'sheet-uppercase.png'),U,[(0,660),(660,1180),(1180,1700),(1700,2336)])
# the big sparkle becomes ✦ (U+2726), sitting around mid-cap height
g=sp[0]; cs=contours(lab,g,0.6); midpx=g[0]['y']+g[0]['h']/2
add('sparkle',0x2726,cs,midpx+350/S)
u,conts,adv=glyphs['sparkle']; K=2.3   # grow the sparkle to roughly cap height, centred at 350
pts=[p for c in conts for p in c]; cx=(min(x for x,_ in pts)+max(x for x,_ in pts))/2; cy=(min(y for _,y in pts)+max(y for _,y in pts))/2
conts=[[(int(round((x-cx)*K)),int(round((y-cy)*K+350))) for x,y in c] for c in conts]
mx=min(x for c in conts for x,_ in c); conts=[[(x-mx+SB,y) for x,y in c] for c in conts]
glyphs['sparkle']=(u,conts,max(x for c in conts for x,_ in c)+SB)
sheet(os.path.join(HERE,'sheet-lowercase.png'),L,[(0,660),(660,1180),(1180,1780),(1780,2336)])

# The sheets have letters only. Digits and symbols are cut from Anton's shapes: thinned to the
# sheets' stroke weight, nudged off-square, and simplified to straight scissor cuts.
ANTON=os.path.join(HERE,'..','..','node_modules','@fontsource','anton','files','anton-latin-400-normal.woff')
def from_anton(chars):
    f=TTFont(ANTON); f.flavor=None; buf=io.BytesIO(); f.save(buf); buf.seek(0)
    fn=ImageFont.truetype(buf,500)   # Anton at 500px has the sheets' ~430px cap height
    rng=np.random.default_rng(7); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))
    for ch in chars:
        im=Image.new('L',(900,1000),0); ImageDraw.Draw(im).text((150,750),ch,font=fn,fill=255,anchor='ls')
        m=cv2.erode(np.array(im),k)
        rot=cv2.getRotationMatrix2D((450,750),float(rng.uniform(-2.5,2.5)),1.0)
        m=(cv2.warpAffine(m,rot,(900,1000))>127).astype(np.uint8)*255
        add(f'uni{ord(ch):04X}',ord(ch),mask_contours(m,5.0),750)
from_anton('0123456789&?:;/%@#()"')

# a few hand-cut punctuation marks so display copy doesn't fall back mid-word
def poly(name,uni,polys,adv):
    glyphs[name]=(uni,[[(x+SB,y) for x,y in p[::-1]] if 0.5*sum(p[i][0]*p[i-1][1]-p[i-1][0]*p[i][1] for i in range(len(p)))<0 else [(x+SB,y) for x,y in p] for p in polys],adv)
dot=[(4,0),(84,6),(78,84),(0,76)]
poly('period',ord('.'),[dot],84+2*SB)
poly('periodcentered',0xB7,[[(x,y+270) for x,y in dot]],84+2*SB)
poly('comma',ord(','),[[(6,84),(86,90),(52,-120),(0,-108)]],86+2*SB)
poly('hyphen',ord('-'),[[(0,250),(230,262),(224,336),(6,326)]],230+2*SB)
ap=[(14,712),(96,716),(70,520),(30,524)]
poly('quotesingle',ord("'"),[ap],96+2*SB); poly('quoteright',0x2019,[ap],96+2*SB)
poly('plus',ord('+'),[[(118,90),(188,96),(182,450),(112,444)],[(0,232),(300,242),(296,306),(4,298)]],300+2*SB)
poly('exclam',ord('!'),[[(8,712),(100,716),(78,190),(26,196)],dot],100+2*SB)

order=['.notdef','space']+sorted(n for n in glyphs)
fb=FontBuilder(UPM,isTTF=True); fb.setupGlyphOrder(order)
cmap={0x20:'space',0xA0:'space'}; cmap.update({u:n for n,(u,_,_) in glyphs.items() if u})
fb.setupCharacterMap(cmap)
tt={}; metrics={}
def draw(conts):
    pen=TTGlyphPen(None)
    for c in conts:
        pen.moveTo(c[0]); [pen.lineTo(p) for p in c[1:]]; pen.closePath()
    return pen.glyph()
nd=TTGlyphPen(None)
for c in [[(50,0),(50,700),(400,700),(400,0)],[(100,50),(350,50),(350,650),(100,650)]]:
    nd.moveTo(c[0]); [nd.lineTo(p) for p in c[1:]]; nd.closePath()
tt['.notdef']=nd.glyph(); metrics['.notdef']=(450,50)
tt['space']=TTGlyphPen(None).glyph(); metrics['space']=(200,0)
for n,(u,conts,adv) in glyphs.items():
    tt[n]=draw(conts); metrics[n]=(adv,SB)
fb.setupGlyf(tt); fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=860,descent=-240)
fb.setupNameTable({'familyName':'HC Cutout','styleName':'Regular','uniqueFontIdentifier':'HC Cutout Regular 1.000',
    'fullName':'HC Cutout Regular','psName':'HCCutout-Regular','version':'Version 1.000',
    'designer':'Harshit Chawla','description':'Hand-cut paper letters, traced from Harshit Chawla\'s alphabet sheets.'})
fb.setupOS2(sTypoAscender=860,sTypoDescender=-240,sTypoLineGap=0,usWinAscent=960,usWinDescent=320,
    sxHeight=int(316*S),sCapHeight=700,achVendID='HCHC',version=4,fsSelection=0x40|0x80,usWeightClass=400)
fb.setupPost()
ttf=os.path.join(OUT,'HCCutout-Regular.ttf'); fb.save(ttf)
f=TTFont(ttf); f.flavor='woff'; f.save(os.path.join(OUT,'HCCutout-Regular.woff'))
print(len(order),'glyphs')
