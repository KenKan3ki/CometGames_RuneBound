import sys; from PIL import Image, ImageDraw; from crops import S; sys.path.insert(0,"/home/user/w/skill/scripts"); import crop_tool as CT, numpy as np, render_model as R
uv=lambda *F:{k:{"uv":[0,0],"uv_size":[16,16]} for k in F}
plant={"bones":[{"name":"c","cubes":[{"origin":[-8,-1,z],"size":[16,16,0],"uv":uv("north","south")} for z in (-4,4)]+[{"origin":[x,-1,-8],"size":[0,16,16],"uv":uv("east","west")} for x in (-4,4)]}]}
soil={"bones":[{"name":"s","cubes":[{"origin":[-8,-16,-8],"size":[16,15,16],"uv":uv("up","north","south","east","west")}]}]}
def scene(L,size,view,reach,at=(0,0,0),bg=(126,160,200)):
    T,Q={},[]
    for p,(x,z) in L:
        for geo,t in ((soil,CT.ref("blocks/farmland_wet")),(plant,p)):
            if t is None: continue
            k=T.setdefault(str(t),len(T)); Q+=[(o+np.array((x*16,0,z*16.)),a,b,(u,v+16*k,w,h)) for o,a,b,(u,v,w,h) in R.quads(geo,{})]
    return R.draw(Q,np.concatenate([np.asarray(CT.load(q)) for q in T])/255,(16,16*len(T)),view,np.array(at,float),reach,size,bg)
if __name__=="__main__":
    N=list(S); g=Image.new("RGB",(4*170+230,7*170),(60,66,72)); d=ImageDraw.Draw(g)
    for i,n in enumerate(N):
        for k in range(4):
            p=f"out/crops/mcrpg_{n}_stage_{k}.png"; im=Image.open(p).resize((160,160),0); d.rectangle((k*170+5,i*170+5,k*170+164,i*170+164),fill=(126,160,200)); g.paste(im,(k*170+5,i*170+5),im)
        g.paste(scene([(f"out/crops/mcrpg_{n}_stage_3.png",(0,0))],220,(-.8,.6,-1),28,(0,3,0)).crop((0,20,220,184)),(4*170+5,i*170+4))
    g.save("/home/user/w/c1.png")
