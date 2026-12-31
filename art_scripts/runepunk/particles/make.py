"""Writes the RunePunk particle files (Bedrock format 1.10.0). Every one takes its color from variable.color, so any element or glow color fits. Usage: make.py <folder>"""
import json, sys, os
OUT=sys.argv[1] if len(sys.argv)>1 else 'particles'; os.makedirs(OUT,exist_ok=True)
TEX={'signs':(128,384),'halo':(128,16),'bits':(64,64),'wide':(256,256),'mark':(384,48),'thread':(32,64)}
P='(variable.particle_age / variable.particle_lifetime)'; R='variable.particle_random_'
N=['variable.nx','variable.ny','variable.nz']; D=['variable.dx','variable.dy','variable.dz']
SIGN='math.floor(variable.sign + variable.particle_random_4 * variable.mix)'
def tint(mul='1',white='0',grey='0',alpha='1'):
    """mul: brightness. white: 0 to 1, how white-hot. grey: 0 to 1, how much it turned to stone dust."""
    return [f'math.lerp(math.lerp(variable.color.{c}, 1, {white}), 0.4, {grey}) * {mul}' if (white,grey)!=('0','0') else f'variable.color.{c} * {mul}' if mul!='1' else f'variable.color.{c}' for c in 'rgb']+[alpha if alpha=='1' else alpha]
def book(tex,x,y,s,n=8,fps=None,step=None):
    f={'base_UV':[x,y],'size_UV':list(s),'step_UV':list(step or (s[0],0)),'max_frame':n}
    f.update({'frames_per_second':fps,'loop':True} if fps else {'stretch_to_lifetime':True,'loop':False}); return tex,{'flipbook':f}
def still(tex,x,y,s): return tex,{'uv':[x,y],'uv_size':list(s)}
def particle(name,uv,size,face,color,life='variable.life',rate='variable.count',steady=False,shape=None,speed=0,move=None,spin=None,turn=None,hit=False,lit=False,blend='alpha'):
    tex,u=uv; w,h=TEX[tex]; c={}
    c['minecraft:emitter_rate_steady' if steady else 'minecraft:emitter_rate_instant']={'spawn_rate':'variable.count / variable.time','max_particles':40} if steady else {'num_particles':rate}
    c['minecraft:emitter_lifetime_once']={'active_time':'variable.time' if steady else 0.05}
    c.update(shape or {'minecraft:emitter_shape_point':{'offset':[0,0,0]}}); c['minecraft:particle_lifetime_expression']={'max_lifetime':life}
    if speed!=0 or (move and 'dynamic' in move): c['minecraft:particle_initial_speed']=speed
    if move: c['minecraft:particle_motion_'+('dynamic' if 'dynamic' in move else 'parametric')]=move.get('dynamic') or move
    if spin: c['minecraft:particle_initial_spin']=spin
    if hit: c['minecraft:particle_motion_collision']={'collision_drag':4,'coefficient_of_restitution':0.3,'collision_radius':0.03}
    b={'size':size,'facing_camera_mode':face[0]}
    if len(face)>1: b['direction']={'mode':'custom','custom_direction':face[1]}
    b['uv']={'texture_width':w,'texture_height':h,**u}; c['minecraft:particle_appearance_billboard']=b
    if lit: c['minecraft:particle_appearance_lighting']={}
    c['minecraft:particle_appearance_tinting']={'color':color}
    json.dump({'format_version':'1.10.0','particle_effect':{'description':{'identifier':f'mcrpg:rp_{name}','basic_render_parameters':{'material':f'particles_{blend}','texture':f'textures/particle/runepunk_{tex}'}},'components':c}},open(f'{OUT}/runepunk_{name}.json','w'),indent=1)
S=['variable.size']*2; CAM=['lookat_xyz']; FACE=['direction_z',N]; WAY=['lookat_direction',D]
var=lambda k:[f'variable.size * {k}']*2
out=lambda w,up:{'minecraft:emitter_shape_point':{'offset':[f'math.random(-{o}, {o}) * variable.radius' for o in(1,1,1)],'direction':[f'variable.nx + math.random(-{w}, {w})',f'variable.ny + math.random(-{w}, {w}) + {up}',f'variable.nz + math.random(-{w}, {w})']}}
fall=lambda drag:{'dynamic':{'linear_acceleration':[0,'variable.gravity',0],'linear_drag_coefficient':drag}}
quarter={'rotation':f'math.floor({R}3 * 4) * 90'}
SPEED=f'variable.speed * (0.6 + {R}1 * 0.8)'; LIFE=f'variable.life * (0.7 + {R}2 * 0.6)'
zig=lambda f,a,r:f'(math.abs(math.mod(variable.particle_age * {f} + {r} * 2, 2) - 1) - 0.5) * {a}'   # goes left and right in straight 45 degree legs
# a rune's life
particle('chips',still('bits',f'math.floor({R}4 * 8) * 8',0,(8,8)),var(f'(0.7 + {R}2 * 0.6)'),CAM,tint(),LIFE,shape=out(.7,.5),speed=SPEED,move=fall(.6),spin=quarter,hit=True,lit=True)
particle('sparks',book('bits',0,48,(8,8)),S,CAM,tint(white=f'(0.7 - {P} * 0.7)'),LIFE,shape=out(.8,.3),speed=SPEED,move=fall(2),spin=quarter)
particle('draw',book('signs',0,'math.floor(variable.sign) * 16',(16,16)),S,FACE,tint(white=f'math.max(0, {P} * 4 - 3)'),rate=1)
particle('sign',still('signs',112,'math.floor(variable.sign) * 16',(16,16)),S,FACE,tint(f'math.lerp(1, 0.45, variable.flicker * (math.sin(variable.particle_age * 1900) + math.sin(variable.particle_age * 730) < 0.2))',white=f'(0.35 + math.max(0, 0.4 - {P} * 2)) * (1 - variable.flicker)'),rate=1)
particle('halo',still('halo','math.floor(variable.sign) * 16',0,(16,16)),S,FACE,tint(alpha=f'variable.alpha * math.sin(180 * math.pow({P}, 0.6))'),rate=1,blend='add')
particle('wake',book('wide',0,0,(32,32)),S,FACE,tint(white=f'math.max(0, 0.8 - {P} * 1.6)'),rate=1)
particle('drift',book('signs',0,f'128 + 16 * {SIGN}',(16,16)),S,CAM,tint(white=f'math.max(0, 0.35 - {P} * 2)'),f'variable.life * (0.8 + {R}1 * 0.4)',
 move={'relative_position':[f'variable.nx * (0.1 + 0.25 * variable.particle_age * variable.speed) + ({R}1 - 0.5) * 2 * variable.radius + '+zig('1.4','0.3',R+'3'),f'({R}2 - 0.5) * variable.radius + variable.particle_age * variable.speed',f'variable.nz * (0.1 + 0.25 * variable.particle_age * variable.speed) + ({R}3 - 0.5) * 2 * variable.radius * math.abs(variable.nx)']})
particle('dust',book('bits',0,24,(8,8)),var(f'(0.7 + {R}1 * 0.5)'),CAM,tint(grey=f'math.min(1, {P} * 1.8)'),LIFE,shape=out(.35,0),speed=SPEED,move=fall(1.5),hit=True)
particle('crumble',book('signs',0,'256 + math.floor(variable.sign) * 16',(16,16),4),S,FACE,tint(grey=f'math.min(0.8, {P} * 1.2)'),rate=1)
particle('shards',still('bits',f'math.floor({R}4 * 8) * 8',8,(8,8)),var(f'(0.7 + {R}2 * 0.7)'),CAM,tint(white=f'0.45 * (math.sin(variable.particle_age * 900 + {R}1 * 360) > 0.75)'),LIFE,shape=out(1.2,.7),speed=SPEED,move=fall(.7),spin={'rotation':f'math.floor({R}3 * 4) * 90','rotation_rate':f'({R}1 - 0.5) * 900'},hit=True)
particle('strokes',still('bits',f'math.floor({R}4 * 8) * 8',16,(8,8)),var(f'(1 - {P} * {P} * 0.6)'),CAM,tint(f'(1 - {P} * 0.5)'),LIFE,shape=out(1.1,.6),speed=SPEED,move=fall(1),spin={'rotation':f'math.floor({R}3 * 4) * 90','rotation_rate':f'({R}1 - 0.5) * 500'})
# where the power comes from
ease=f'math.pow({P}, 1.4)'
particle('stream',book('bits',0,32,(8,8),fps=14),var(f'math.min(1, {P} * 6) * math.min(1, (1 - {P}) * 5 + 0.35)'),CAM,tint(white=f'math.max(0, {P} * 3 - 2.2)'),steady=True,
 move={'relative_position':[f'variable.dx * {ease} + '+zig('2.2','0.22',R+'1')+f' * (1 - {P})',f'variable.dy * {ease} + math.sin(180 * {P}) * (0.15 + {R}2 * 0.35)',f'variable.dz * {ease} + '+zig('2.2','0.22',R+'3')+f' * (1 - {P})']})
particle('thread',book('thread',0,0,(32,8),fps=16,step=(0,8)),['variable.len','variable.size'],WAY,tint(),rate=1)
a1=f'{R}1 * 360'; r1=f'variable.radius * (0.7 + {R}2 * 0.5) * math.pow(1 - {P}, 1.5)'
particle('gather',book('bits',0,56,(8,8)),S,CAM,tint(white=f'math.max(0, {P} * 2 - 1.2)'),f'variable.life * (0.8 + {R}4 * 0.4)',steady=True,
 move={'relative_position':[f'math.cos({a1}) * {r1}',f'({R}3 - 0.35) * 1.3 * {r1}',f'math.sin({a1}) * {r1}']})
particle('full',book('wide',0,128,(32,32)),S,CAM,tint(white=f'math.max(0, 0.3 - {P} * 0.5)'),rate=1)
# the eight work runes
particle('lift_mark',book('mark',0,0,(48,48),fps=10),S,['emitter_transform_xz'],tint(),rate=1)
disc=[f'math.cos({a1}) * math.sqrt({R}2) * variable.radius',f'math.sin({a1}) * math.sqrt({R}2) * variable.radius']
particle('lift_stones',still('bits',f'math.floor({R}4 * 8) * 8',0,(8,8)),var(f'(0.7 + {R}3 * 0.6) * math.min(1, (1 - {P}) * 6)'),CAM,tint(),f'variable.life * (0.7 + {R}3 * 0.5)',lit=True,spin={'rotation':f'math.floor({R}3 * 4) * 90','rotation_rate':f'({R}1 - 0.5) * 120'},
 move={'relative_position':[disc[0],f'variable.speed * (0.5 + {R}4) * (1 - math.pow(1 - {P}, 2)) + math.sin(variable.particle_age * 260 + {R}1 * 360) * 0.04',disc[1]]})
particle('lift_bars',still('bits',8,16,(8,8)),['variable.size',f'variable.size * (0.6 + 2 * math.sin(180 * {P}))'],['lookat_y'],tint(f'(1 - {P} * 0.4)'),f'variable.life * (0.7 + {R}3 * 0.6)',
 move={'relative_position':[f'math.cos({a1}) * variable.radius',f'{P} * variable.speed',f'math.sin({a1}) * variable.radius']})
particle('push_mark',book('wide',0,224,(32,32)),S,WAY,tint(white=f'math.max(0, 0.7 - {P} * 2)'),rate=1)
particle('push_streak',still('bits',0,16,(8,8)),[f'variable.len * (1 - {P})',f'variable.size * (1 - {P} * 0.5)'],WAY,tint(f'(1 - {P} * 0.45)'),LIFE,shape={'minecraft:emitter_shape_sphere':{'radius':'variable.radius','direction':'outwards'}})
# Bedrock takes only a number for frames_per_second (John's PS5 log, Dec 31), so the frame is a formula here
particle('turn',still('wide','math.floor(math.mod(variable.particle_age * variable.speed * 16, 8)) * 32',160,(32,32)),S,FACE,tint(),rate=1)
particle('embers',book('bits',0,40,(8,8)),var(f'(0.7 + {R}3 * 0.6)'),CAM,tint(f'(1 - {P} * 0.5)',white=f'math.max(0, 0.8 - {P} * 2)'),LIFE,
 move={'relative_position':[f'{disc[0]} + '+zig('2.6','0.24',R+'3')+f' * math.min(1, {P} * 3)',f'variable.particle_age * variable.speed * (0.7 + {R}4 * 0.6)',disc[1]]})
particle('glow',still('wide',0,192,(32,32)),S,CAM,tint(alpha=f'variable.alpha * math.min(1, math.min({P}, 1 - {P}) * 8) * (0.88 + 0.12 * math.sin(variable.particle_age * 200))'),rate=1,blend='add')
particle('hold',book('wide',0,64,(32,32)),S,CAM,tint(white=f'0.5 * (math.abs({P} - 0.42) < 0.08)'),rate=1)
particle('call',book('wide',0,96,(32,32)),S,CAM,tint(white=f'math.max(0, 0.6 - {P} * 1.5)'),rate=1)
particle('guard',book('wide',0,32,(32,32)),S,FACE,tint(white=f'math.max(0, 1 - {P} * 3.5)'),rate=1,blend='blend')
# trouble
jump='(math.sin(math.floor(variable.particle_age * 11) * 137) > 0.75)'
particle('glitch',book('signs',64,'256 + math.floor(variable.sign) * 16',(16,16),4,fps=11),S,FACE,tint(f'math.lerp(1, 0.4, math.sin(math.floor(variable.particle_age * 11) * 221) > 0.3)',white=f'0.25 * {jump}'),rate=1,
 move={'relative_position':[f'variable.nz * 0.09 * {jump}',f'-0.06 * {jump}',f'-variable.nx * 0.09 * {jump}']})
