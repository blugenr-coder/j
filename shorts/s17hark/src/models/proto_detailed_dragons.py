# s14 PROTOTYPE B "detailed" (prototype only: NOT used by the story; dragons14.js is untouched).
#   python3 src/models/proto_detailed_dragons.py [dad] [dan]   -> assets/proto_detailed_dad.glb, assets/proto_detailed_dan.glb
# A properly modelled stylized dragon pair, built in Blender (bpy 5.3) from a signed-distance sculpt:
#   * the body (torso, belly, long neck, sculpted head with brow ridges / cheeks / nostrils / eye sockets, tail with a spade,
#     legs with toes, arms with 3 fingers + a thumb) is ONE smooth-blended SDF, meshed with surface nets (quads), projected
#     onto the exact surface and Taubin-smoothed; the lower jaw (+ throat + tongue) and the wing arms are separate SDF pieces;
#   * real wing bones (humerus, forearm, wrist knuckle, 4 fingers, a thumb claw) with scalloped membranes baked with veins;
#   * eyes (domed cornea, iris with a limbal ring, pupil, a glint), upper / lower EYELIDS on their own bones, teeth + fangs,
#     curved ribbed horns, hooked claws on every finger / toe, dorsal blades from the head to the tail;
#   * an ARMATURE (~70 bones) with distance + region based skin weights (max 4) and SOCKET bones for the story handles
#     (sock_palm_L/R, sock_seat, sock_mouth, sock_chest, sock_head);
#   * per-vertex colour (back / belly gradient, mottling, inner mouth, the FLOUR patch, the SOOT where Dad's eyebrows were,
#     Daniel's glasses rings + hoodie collar) and mask channels for the three.js shader (web/story/proto/detailed/):
#     UV0 = (belly, s along the spine for the belly plates and the gulp glow), UV1 = (flour, soot), UV2 = (fabric, ring).
# Frames: the DESIGN frame is three.js (x = the dragon's left, y up, z forward); Blender gets (x, -z, y); the glTF export
# (+Y up) gives the design frame back. Units = story units (Daniel 2.15, Mia 1.75, Dad 2.70).
import sys, os, json, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from proto_detailed_sdf import *

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HEX = lambda h: np.array([((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], dtype=f32)
def srgb2lin(c): c = np.asarray(c, dtype=f32); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
MIR = lambda p: (-p[0], p[1], p[2])
add3 = lambda a, b, k=1.0: tuple(float(a[i] + k * b[i]) for i in range(3))


# =====================================================================================================================
# THE TWO CHARACTERS (all numbers in story units, design frame)
# =====================================================================================================================
def spec_dad():
    s = dict(who='dad', h=0.065, hk=1.2, snoutK=0.95)
    s['col'] = dict(body=0xc93a2c, back=0x8a1f1a, belly=0xf1c88e, belly2=0xd99b5c, mouth=0x7a1a22, tongue=0xd8556a,
                    membrane=0xe06a3c, membrane2=0x9c2c1e, horn=0xf3e6c8, hornBase=0x6e4a36, claw=0xf6efe0, clawBase=0x5a3a2c,
                    spike=0xf0a040, spikeBase=0x9a2a1c, iris=0xffb21e, iris2=0xd46a0a, pupil=0x1a0d08, sclera=0xfff6e6,
                    flour=0xf7f3ea, soot=0x2a1a18, singe=0xec9480, nostril=0x3a0e10)
    J = dict(hip=(0, 4.45, -0.35), spine=(0, 5.95, 0.15), chest=(0, 7.5, 0.25), neck0=(0, 8.85, 0.05), neck1=(0, 10.05, 0.4),
             neck2=(0, 11.1, 1.0), neck3=(0, 11.95, 1.8), head0=(0, 12.5, 2.6),
             thigh=(1.45, 4.35, -0.15), knee=(1.9, 2.75, 1.05), ankle=(1.95, 1.0, -0.35), ball=(2.0, 0.36, 0.72),
             shoulder=(1.72, 8.1, 0.5), elbow=(2.6, 6.7, 0.1), wrist=(2.55, 5.85, 1.65),
             wroot=(0.85, 8.75, -1.05), welbow=(3.5, 10.7, -2.35), wwrist=(6.35, 12.75, -1.75))
    s['J'] = J
    s['tail'] = [(0, 4.05, -1.45), (0, 2.95, -3.15), (0, 1.75, -4.85), (0.55, 0.98, -6.55), (1.6, 0.66, -8.0), (2.95, 0.55, -8.95),
                 (4.3, 0.55, -9.35), (5.45, 0.6, -9.2)]
    s['tailR'] = [1.25, 1.0, 0.74, 0.54, 0.4, 0.3, 0.22, 0.15]
    s['spade'] = True
    s['neckR'] = [1.3, 1.04, 0.94, 0.9, 0.92]
    s['torso'] = [((0, 4.75, -0.15), (1.9, 1.45, 1.55), 0.0),        # pelvis
                  ((0, 5.85, 0.55), (2.05, 2.05, 1.9), 0.6),         # the dad belly
                  ((0, 7.45, 0.45), (1.9, 1.6, 1.5), 0.6),           # chest
                  ((1.45, 8.0, 0.35), (0.85, 0.8, 0.85), 0.4), ((-1.45, 8.0, 0.35), (0.85, 0.8, 0.85), 0.4)]   # shoulders
    s['spineR'] = (1.35, 1.3, 1.25)
    s['leg'] = dict(thighBlob=((1.6, 3.85, 0.3), (1.05, 1.35, 1.2)), shin=(0.78, 0.52), foot=(0.52, 0.46), toeL=0.78, toeR=0.24,
                    toes=[(-0.38, 0.0), (0.0, 0.0), (0.38, 0.0)], spread=0.32, heel=True, clawL=0.42)
    s['arm'] = dict(up=(0.74, 0.56), fore=(0.56, 0.44), bicep=0.68,
                    hand=dict(f=(0.05, -0.42, 1.0), u=(0.25, 1.0, 0.25), palm=(0.62, 0.3, 0.6), palmOff=0.45,
                              fingers=[(-0.36, 0.62, 0.5, 0.215), (0.0, 0.66, 0.52, 0.225), (0.36, 0.6, 0.48, 0.21)],
                              thumb=(0.62, 0.55, 0.42, 0.21), spread=0.26, curl=0.35, clawL=0.46))
    s['head'] = dict(
        cranium=((0, 0.55, 0.3), (1.15, 1.02, 1.2)), snout=((0, 0.16, 1.85), (0.78, 0.6, 1.45)), nose=((0, 0.2, 2.75), (0.56, 0.38, 0.42)),
        ridge=((0, 0.78, 0.95), (0, 0.55, 2.6), 0.2, 0.12), arch=((0.74, 0.36, 0.55), (0.56, 0.22, 2.05), 0.17, 0.09),
        brow=((0.6, 0.98, 1.12), (0.44, 0.26, 0.4)), cheek=((0.82, -0.02, 0.45), (0.52, 0.52, 0.62)),
        jawMuscle=((0.86, 0.1, -0.2), (0.45, 0.55, 0.55)),
        nostril=((0.27, 0.5, 2.88), 0.14), eye=((0.66, 0.66, 1.2), 0.31), eyeDir=(0.5, 0.12, 1.0),
        mouthY=-0.16, jaw=[((0, -0.38, 1.35), (0.72, 0.4, 1.35)), ((0, -0.36, 2.32), (0.56, 0.31, 0.52)), ((0, -0.46, 0.22), (0.82, 0.52, 0.85))],
        tongue=dict(a=(0, -0.2, 0.3), b=(0, -0.19, 2.15), w=0.4, th=0.17), hinge=(0, 0.02, 0.05), blush=(0.74, 0.1, 1.45, 0.42),
        horns=[dict(base=(0.52, 1.25, 0.05), pts=[(0, 0, 0), (0.2, 0.62, -0.52), (0.5, 0.86, -1.42), (0.72, 0.7, -2.15)], r=0.3, ribs=(7, 0.12)),
               dict(base=(0.96, 0.62, -0.25), pts=[(0, 0, 0), (0.32, 0.1, -0.35), (0.55, 0.05, -0.85)], r=0.15, ribs=(4, 0.1)),
               dict(base=(0.0, 0.72, 2.3), pts=[(0, 0, 0), (0, 0.22, 0.02), (0, 0.36, -0.12)], r=0.13, ribs=(2, 0.08))],
        frills=[((1.05, 0.15, -0.55), (0.45, 0.05, -0.55), 0.24), ((1.0, -0.2, -0.45), (0.5, -0.25, -0.5), 0.18)],
        teeth=dict(fang=(2.0, 0.24, 0.07), n=7, small=0.11, lower=5),
        brows=False, rings=False, soot=True)
    s['wing'] = dict(rUp=(0.34, 0.25), rFore=(0.25, 0.2), knuckle=0.3, rFing=(0.14, 0.05),
                     tips=[(2.9, 1.45, -0.3), (3.65, -1.0, -0.95), (2.65, -3.95, -1.45), (0.95, -5.7, -1.6)],
                     body=(1.15, 5.5, -1.35), scallop=0.17, thumb=0.42)
    s['spikes'] = dict(h=[0.32, 0.62, 0.18], gapZ=None)
    s['flour'] = dict(c=(0.35, 7.55), r=0.95)
    return s


def spec_dan():
    k = 0.42
    s = dict(who='dan', h=0.026, hk=k, snoutK=0.78)
    s['col'] = dict(body=0x3f8fe6, back=0x2a5fb4, belly=0xd7ecff, belly2=0x9ccaf2, mouth=0x6a1e30, tongue=0xe06a82,
                    membrane=0x7fc4ff, membrane2=0x2f6fc8, horn=0xeef5ff, hornBase=0x7d94b8, claw=0xf7f9fb, clawBase=0x6b7f9e,
                    spike=0xbfe4ff, spikeBase=0x2f6fc8, iris=0x8a5426, iris2=0x4a2a12, pupil=0x140a06, sclera=0xfffaf2,
                    ring=0x15182a, fabric=0x2e6fe0, fabric2=0x1f4fae, string=0xf6f6f2, aglet=0xb8bcc6, nostril=0x16264a)
    J = dict(hip=(0, 1.22, -0.55), spine=(0, 1.34, 0.05), chest=(0, 1.46, 0.6), neck0=(0, 1.62, 0.95), neck1=(0, 1.98, 1.18),
             neck2=(0, 2.32, 1.3), head0=(0, 2.62, 1.38),
             thigh=(0.44, 1.12, -0.5), knee=(0.56, 0.72, -0.12), ankle=(0.56, 0.27, -0.66), ball=(0.58, 0.1, -0.36),
             shoulder=(0.4, 1.36, 0.62), elbow=(0.5, 0.86, 0.5), wrist=(0.5, 0.27, 0.74),
             wroot=(0.26, 1.82, 0.38), welbow=(0.85, 2.12, 0.12), wwrist=(1.42, 2.44, 0.22))
    s['J'] = J
    s['tail'] = [(0, 1.08, -1.0), (0, 0.78, -1.48), (0, 0.48, -1.92), (0.22, 0.27, -2.32), (0.58, 0.16, -2.6), (0.98, 0.15, -2.72),
                 (1.34, 0.17, -2.62)]
    s['tailR'] = [0.42, 0.33, 0.25, 0.19, 0.14, 0.1, 0.07]
    s['spade'] = False
    s['neckR'] = [0.45, 0.36, 0.33, 0.32]
    s['torso'] = [((0, 1.23, -0.5), (0.56, 0.5, 0.58), 0.0),
                  ((0, 1.2, 0.02), (0.64, 0.6, 0.85), 0.25),
                  ((0, 1.42, 0.55), (0.55, 0.52, 0.5), 0.25),
                  ((0.38, 1.4, 0.6), (0.24, 0.26, 0.26), 0.15), ((-0.38, 1.4, 0.6), (0.24, 0.26, 0.26), 0.15)]
    s['spineR'] = (0.5, 0.5, 0.48)
    s['leg'] = dict(thighBlob=((0.5, 1.0, -0.38), (0.32, 0.4, 0.4)), shin=(0.2, 0.15), foot=(0.15, 0.135), toeL=0.22, toeR=0.075,
                    toes=[(-0.11, 0.0), (0.0, 0.0), (0.11, 0.0)], spread=0.3, heel=True, clawL=0.12)
    s['arm'] = dict(up=(0.22, 0.17), fore=(0.17, 0.14), bicep=0.2,
                    hand=dict(f=(0.0, -0.18, 1.0), u=(0.0, 1.0, 0.18), palm=(0.19, 0.09, 0.17), palmOff=0.12,
                              fingers=[(-0.11, 0.17, 0.13, 0.068), (0.0, 0.18, 0.14, 0.072), (0.11, 0.17, 0.13, 0.068)],
                              thumb=(0.17, 0.13, 0.1, 0.064), spread=0.22, curl=0.25, clawL=0.12))
    s['head'] = dict(
        cranium=((0, 0.5, 0.2), (1.22, 1.12, 1.18)), snout=((0, 0.16, 1.45), (0.9, 0.74, 1.05)), nose=((0, 0.2, 2.1), (0.78, 0.56, 0.5)),
        brow=((0.62, 1.0, 1.0), (0.36, 0.2, 0.32)), cheek=((0.86, -0.02, 0.35), (0.56, 0.55, 0.62)),
        jawMuscle=((0.86, 0.1, -0.25), (0.45, 0.55, 0.55)),
        nostril=((0.33, 0.6, 2.28), 0.15), eye=((0.6, 0.62, 1.12), 0.42), eyeDir=(0.32, 0.06, 1.0),
        mouthY=-0.16, jaw=[((0, -0.36, 1.15), (0.74, 0.4, 1.15)), ((0, -0.35, 1.95), (0.58, 0.32, 0.45)), ((0, -0.46, 0.15), (0.85, 0.52, 0.85))],
        tongue=dict(a=(0, -0.2, 0.25), b=(0, -0.19, 1.75), w=0.42, th=0.17), hinge=(0, 0.02, 0.0), blush=(0.74, 0.12, 1.4, 0.4),
        horns=[dict(base=(0.5, 1.4, -0.1), pts=[(0, 0, 0), (0.08, 0.32, -0.25), (0.18, 0.45, -0.6)], r=0.24, ribs=(3, 0.1))],
        frills=[((1.12, 0.2, -0.45), (0.38, 0.06, -0.42), 0.22)],
        teeth=dict(fang=(1.7, 0.2, 0.06), n=0, small=0.0, lower=0),
        brows=False, rings=True, soot=False, singeMask=True)
    s['wing'] = dict(rUp=(0.09, 0.07), rFore=(0.07, 0.055), knuckle=0.08, rFing=(0.045, 0.018),
                     tips=[(0.75, 0.42, -0.1), (0.95, -0.25, -0.3), (0.7, -0.92, -0.42), (0.25, -1.25, -0.45)],
                     body=(0.32, 1.45, -0.42), scallop=0.15, thumb=0.11)
    s['spikes'] = dict(h=[0.09, 0.12, 0.05], gapZ=(-0.62, 0.62))
    s['hood'] = True
    s['seat'] = ((0, 1.86, -0.08), (0.34, 0.13, 0.42), 0.12)   # (finish) a flatter saddle on the back for Mia (the round back let her leg boxes rock)
    return s


# =====================================================================================================================
# THE SKELETON
# =====================================================================================================================
class Bones:
    def __init__(self): self.b = {}; self.order = []
    def add(self, name, head, tail, parent=None, deform=True):
        self.b[name] = dict(head=np.array(head, dtype=f32), tail=np.array(tail, dtype=f32), parent=parent, deform=deform); self.order.append(name)


def hand_frame(H):
    f = norm(H['f']); u = norm(H['u']); u = norm(u - f * (u @ f)); sx = np.cross(f, u)   # sx = the thumb side (inner, -x for L)
    return f, u, sx


def rot_about(v, axis, a):
    axis = norm(axis); v = np.asarray(v, dtype=f32)
    return (v * math.cos(a) + np.cross(axis, v) * math.sin(a) + axis * (axis @ v) * (1 - math.cos(a))).astype(f32)


def build_skeleton(S):
    J = S['J']; B = Bones(); hk = S['hk']
    B.add('root', (0, 0, 0), (0, 0.3 * hk / 0.42 if S['who'] == 'dan' else 1.0, 0))
    B.add('pelvis', J['hip'], J['spine'], 'root')
    B.add('spine', J['spine'], J['chest'], 'pelvis')
    B.add('chest', J['chest'], J['neck0'], 'spine')
    nk = ['neck0', 'neck1', 'neck2', 'neck3'] if 'neck3' in J else ['neck0', 'neck1', 'neck2']
    pts = [J[n] for n in nk] + [J['head0']]
    par = 'chest'
    for i, n in enumerate(nk):
        B.add(n, pts[i], pts[i + 1], par); par = n
    H = S['head']; h0 = np.array(J['head0'], dtype=f32)
    sk = S['snoutK']
    hp = lambda p: h0 + hk * np.array([p[0], p[1], p[2] if p[2] <= 0.6 else 0.6 + (p[2] - 0.6) * sk], dtype=f32)
    S['hp'] = hp
    B.add('head', h0, hp((0, 0.2, 2.7)), par)
    B.add('jaw', hp(H['hinge']), hp((0, -0.38, 2.6)), 'head')
    # (finish) a rigged tongue (3 bones on the jaw): 'spicy' (tongue out) and the roar / gulp
    tg = H['tongue']; ta, tb = np.array(hp(tg['a']), f32), np.array(hp(tg['b']), f32); par = 'jaw'
    for i in range(3):
        B.add('tongue%d' % i, ta + (tb - ta) * (i / 3), ta + (tb - ta) * ((i + 1) / 3), par); par = 'tongue%d' % i
    for sd, sg in (('L', 1), ('R', -1)):
        ec = hp((sg * H['eye'][0][0], H['eye'][0][1], H['eye'][0][2])); ed = norm((sg * H['eyeDir'][0], H['eyeDir'][1], H['eyeDir'][2]))
        er = H['eye'][1] * hk
        B.add('eye_' + sd, ec, ec + ed * er, 'head')
        B.add('lidU_' + sd, ec, ec + ed * er * 0.9 + np.array([0, er * 0.1, 0], dtype=f32), 'head')
        B.add('lidD_' + sd, ec, ec + ed * er * 0.9 - np.array([0, er * 0.1, 0], dtype=f32), 'head')
    # tail
    T = S['tail']; par = 'pelvis'
    tp = [J['hip']] + T
    for i in range(len(T) - 1):
        B.add('tail%d' % i, tp[i + 1], tp[i + 2], par); par = 'tail%d' % i
    # limbs: the left side, then the right mirrored
    A = S['arm']; W = S['wing']; Lb = []
    Lb.append(('thigh', J['thigh'], J['knee'], 'pelvis')); Lb.append(('shin', J['knee'], J['ankle'], 'thigh'))
    Lb.append(('foot', J['ankle'], J['ball'], 'shin'))
    Lb.append(('upperarm', J['shoulder'], J['elbow'], 'chest')); Lb.append(('forearm', J['elbow'], J['wrist'], 'upperarm'))
    Hn = A['hand']; f, u, sx = hand_frame(Hn)
    w = np.array(J['wrist'], dtype=f32); pc = w + f * Hn['palmOff']
    Lb.append(('hand', w, pc + f * Hn['palm'][2] * 0.8, 'forearm'))
    mv = np.array([-1, 1, 1], f32)
    S['handF'] = {'L': (f, u, sx, pc), 'R': (f * mv, u * mv, sx * mv, pc * mv)}
    for i, (off, la, lb, r) in enumerate(Hn['fingers']):
        d = rot_about(f, u, -off / 0.36 * Hn['spread'] * 0.8)
        d = norm(d - u * Hn['curl'] * 0.25)
        base = pc + f * Hn['palm'][2] * 0.65 + sx * off * (Hn['palm'][0] / 0.62) - u * 0.02
        mid = base + d * la; d2 = norm(d - u * Hn['curl']); tip = mid + d2 * lb
        Lb.append(('fing%da' % i, base, mid, 'hand')); Lb.append(('fing%db' % i, mid, tip, 'fing%da' % i))
    to, la, lb, r = Hn['thumb']
    tb = pc + sx * Hn['palm'][0] * 0.75 - u * Hn['palm'][1] * 0.2
    td = norm(f * 0.75 + sx * 0.55 - u * 0.25); tm = tb + td * la; td2 = norm(td - sx * 0.35 - u * 0.25); tt = tm + td2 * lb
    Lb.append(('thumba', tb, tm, 'hand')); Lb.append(('thumbb', tm, tt, 'thumba'))
    wr, we, ww = np.array(J['wroot'], f32), np.array(J['welbow'], f32), np.array(J['wwrist'], f32)
    Lb.append(('wingUp', wr, we, 'chest')); Lb.append(('wingFore', we, ww, 'wingUp'))
    Lb.append(('wingHand', ww, ww + norm(ww - we) * W['knuckle'] * 1.5, 'wingFore'))
    for i, tpp in enumerate(W['tips']): Lb.append(('wingF%d' % i, ww, ww + np.array(tpp, f32), 'wingHand'))
    side_names = set(n for n, _, _, _ in Lb)
    for sd, m in (('L', np.array([1, 1, 1], f32)), ('R', mv)):
        for n, a, b, p in Lb:
            B.add(n + '_' + sd, np.array(a, f32) * m, np.array(b, f32) * m, p + '_' + sd if p in side_names else p)
    return B


# =====================================================================================================================
# THE SCULPT (SDF pieces)
# =====================================================================================================================
def ell(c, r): return ellipsoid(c, r)


def sculpt(S, B):
    """returns dict of pieces: name -> (F, groups[(label, F)], bbox)"""
    J = S['J']; hk = S['hk']; hp = S['hp']; H = S['head']
    groups = []   # (label, Shape, joinK)
    hs = lambda c, r: ell(hp(c), tuple(np.array(r) * hk * np.array([1, 1, S['snoutK'] if c[2] > 0.6 else 1.0])))
    # ---- torso
    tor = Shape()
    for i, (c, r, k) in enumerate(S['torso']): tor.u(ell(c, r), k)
    sp = S['spineR']
    tor.u(rcone(J['hip'], J['spine'], sp[0], sp[1]), 0.4 * hk / 0.42 if S['who'] == 'dan' else 0.5)
    tor.u(rcone(J['spine'], J['chest'], sp[1], sp[2]), 0.3)
    if S.get('seat'): sc_, sr_, sk_ = S['seat']; tor.u(ell(sc_, sr_), sk_)
    groups.append(('torso', tor, 0))
    # ---- neck
    nk = [J[n] for n in ('neck0', 'neck1', 'neck2', 'neck3') if n in J] + [J['head0']]
    neck = Shape(); R = S['neckR']
    neck.u(rcone(J['chest'], nk[0], R[0] * 1.1, R[0]))
    for i in range(len(nk) - 1): neck.u(rcone(nk[i], nk[i + 1], R[i], R[i + 1]), 0.2 * R[0])
    groups.append(('neck', neck, 0.45 * R[0]))
    # ---- head (upper)
    head = Shape()
    head.u(hs(*H['cranium'])).u(hs(*H['snout']), 0.45 * hk).u(hs(*H['nose']), (0.18 if S['who'] == 'dad' else 0.35) * hk)
    if H.get('arch'):
        for sg in (1, -1): aa, bb_, r1, r2 = H['arch']; head.u(rcone(hp((sg * aa[0], aa[1], aa[2])), hp((sg * bb_[0], bb_[1], bb_[2])), r1 * hk, r2 * hk), 0.12 * hk)
    if H.get('ridge'): ra, rb, r1, r2 = H['ridge']; head.u(rcone(hp(ra), hp(rb), r1 * hk, r2 * hk), 0.25 * hk)
    for sg in (1, -1):
        mm = lambda c: (sg * c[0], c[1], c[2])
        head.u(hs(mm(H['brow'][0]), H['brow'][1]), 0.22 * hk)
        head.u(hs(mm(H['cheek'][0]), H['cheek'][1]), 0.35 * hk)
        head.u(hs(mm(H['jawMuscle'][0]), H['jawMuscle'][1]), 0.3 * hk)
        nc, nr = H['nostril']; head.u(sphere(hp(mm(nc)), nr * hk), 0.12 * hk)
    hy0 = float(hp((0, H['mouthY'], 0))[1])
    head.i(halfspace((0, -1, 0), -hy0), 0.04 * hk)
    for sg in (1, -1):
        mm = lambda c: (sg * c[0], c[1], c[2])
        ec, er = H['eye']
        head.s(sphere(hp(mm(ec)), er * hk * 1.04), 0.07 * hk)
        nc, nr = H['nostril']; ncc = hp(mm(nc)) + hk * np.array([sg * 0.02, 0.05, 0.13 * S['snoutK']], f32)
        head.s(sphere(ncc, nr * hk * 0.55), 0.05 * hk)
    groups.append(('head', head, 0.3 * R[-1]))
    # ---- glasses rings (Daniel) and the hoodie collar / hood
    extra = []
    # (finish) no sculpted glasses ring any more: it was unioned into the face and dented the snout; see GLASSES below
    if S.get('hood'):
        hd = Shape(); n0 = np.array(J['neck0'], f32); n1 = np.array(J['neck1'], f32); ax = norm(n1 - n0)
        c = n0 + ax * 0.06
        hd.u(torus(c, ax, R[0] * 0.98, 0.085, 1.25))
        hd.u(ellipsoid(c + np.array([0, 0.05, -0.32], f32), (0.4, 0.2, 0.2)), 0.08)      # the hood lying on the back
        extra.append(('fabric', hd, 0.05))
    # ---- tail
    T = [J['hip']] + S['tail']; TR = [S['tailR'][0] * 1.05] + S['tailR']
    tl = Shape()
    for i in range(len(T) - 1): tl.u(rcone(T[i], T[i + 1], TR[i], TR[i + 1]), 0.1 * TR[0])
    if S['spade']:
        a = np.array(T[-2], f32); b = np.array(T[-1], f32); d = norm(b - a)
        c = b + d * 0.35; side = norm(np.cross(d, (0, 1, 0)))
        Rm = np.stack([side, V(0, 1, 0), d], 1)
        tl.u(ellipsoid(c, (0.62, 0.11, 0.55), Rm), 0.12)
        tl.u(ellipsoid(c + d * 0.42, (0.3, 0.09, 0.42), Rm), 0.1)
    groups.append(('tail', tl, 0.35 * TR[0]))
    # ---- legs, arms, hands: the left side, the right one mirrored (F_R(p) = F_L(mirror p))
    Lg = S['leg']; A = S['arm']; sd = 'L'; LG = []
    leg = Shape()
    tb = Lg['thighBlob']; leg.u(ell(tb[0], tb[1]))
    leg.u(rcone(J['thigh'], J['knee'], tb[1][0] * 0.75, Lg['shin'][0]), 0.2 * Lg['shin'][0])
    leg.u(rcone(J['knee'], J['ankle'], Lg['shin'][0], Lg['shin'][1]), 0.15 * Lg['shin'][0])
    leg.u(rcone(J['ankle'], J['ball'], Lg['foot'][0], Lg['foot'][1]), 0.2 * Lg['foot'][0])
    LG.append(('leg', leg, 0.5 * Lg['shin'][0]))
    toes = Shape(); ball = np.array(J['ball'], f32); ank = np.array(J['ankle'], f32)
    fd = norm((ball - ank) * np.array([1, 0, 1], f32)); side = norm(np.cross((0, 1, 0), fd))
    TL = []
    for i, (o, _) in enumerate(Lg['toes']):
        d = norm(rot_about(fd, (0, 1, 0), -o / 0.38 * Lg['spread']))
        b0 = ball + side * o * (Lg['foot'][1] / 0.46) * 1.1 + np.array([0, -Lg['foot'][1] * 0.25, 0], f32)
        tip = b0 + d * Lg['toeL'] + np.array([0, -Lg['toeR'] * 0.2, 0], f32)
        tip[1] = max(tip[1], Lg['toeR'] * 0.85)
        toes.u(rcone(b0, tip, Lg['toeR'] * 1.15, Lg['toeR']), 0.05 * Lg['toeL'])
        toes.u(sphere(tip - d * Lg['toeR'] * 0.3 + np.array([0, Lg['toeR'] * 0.15, 0], f32), Lg['toeR'] * 0.85), 0.06 * Lg['toeL'])
        TL.append((tip, d))
    if Lg['heel']:
        hb = ank + np.array([0, -Lg['foot'][0] * 0.4, 0], f32) - fd * Lg['foot'][0] * 0.55
        toes.u(sphere(hb, Lg['toeR'] * 0.95), 0.1 * Lg['toeL'])
        TL.append((hb - fd * Lg['toeR'] * 0.6, norm(-fd + np.array([0, -0.3, 0], f32))))
    mv = np.array([-1, 1, 1], f32)
    S['toes'] = {'L': TL, 'R': [(t * mv, d * mv) for t, d in TL]}
    LG.append(('foot', toes, 0.25 * Lg['foot'][1]))
    arm = Shape()
    arm.u(rcone(J['shoulder'], J['elbow'], A['up'][0], A['up'][1]))
    mid = (np.array(J['shoulder'], f32) * 0.55 + np.array(J['elbow'], f32) * 0.45)
    arm.u(sphere(mid + np.array([0, 0, A['bicep'] * 0.25], f32), A['bicep']), 0.3 * A['up'][0])
    arm.u(rcone(J['elbow'], J['wrist'], A['fore'][0], A['fore'][1]), 0.15 * A['fore'][0])
    LG.append(('arm', arm, 0.5 * A['up'][0]))
    Hn = A['hand']; f, u, sx, pc = S['handF']['L']
    Rm = np.stack([sx, u, f], 1)
    hand = Shape().u(ellipsoid(pc, Hn['palm'], Rm))
    hand.u(rcone(J['wrist'], pc, A['fore'][1], Hn['palm'][1] * 1.4), 0.2 * A['fore'][1])
    LG.append(('hand', hand, 0.25 * A['fore'][1]))
    for i, fg in enumerate(Hn['fingers']):
        r = fg[3]; ba = B.b['fing%da_L' % i]; bb = B.b['fing%db_L' % i]
        fs = Shape().u(rcone(ba['head'], ba['tail'], r * 1.12, r)).u(sphere(ba['tail'], r * 1.05), 0.03 * r)
        fs.u(rcone(bb['head'], bb['tail'], r, r * 0.86), 0.05 * r)
        LG.append(('fing%d' % i, fs, 0.35 * r))
    r = Hn['thumb'][3]; ba = B.b['thumba_L']; bb = B.b['thumbb_L']
    fs = Shape().u(rcone(ba['head'], ba['tail'], r * 1.15, r)).u(rcone(bb['head'], bb['tail'], r, r * 0.86), 0.05 * r)
    LG.append(('thumb', fs, 0.35 * r))
    for lab_, f_, k in LG:
        groups.append((lab_ + '_L', f_, k))
        groups.append((lab_ + '_R', (lambda g: (lambda P: g(P * mv)))(f_), k))
    groups.extend((l, f_, k) for (l, f_, k) in extra)

    def F_body(P):
        d = None
        for lab, f_, k in groups:
            v = f_(P); d = v if d is None else smin(d, v, k)
        return d
    # ---- jaw piece (lower jaw + throat + tongue)
    jaw = Shape()
    for c, r in H['jaw']: jaw.u(hs(c, r), 0.3 * hk)
    for sg in (1, -1): jaw.u(hs((sg * 0.7, -0.3, 0.3), (0.32, 0.36, 0.5)), 0.25 * hk)
    jaw.i(halfspace((0, 1, 0), hy0 - 0.05 * hk), 0.03 * hk)
    F_jaw = jaw   # (finish) the tongue is its own rigged mesh now
    # ---- wing arm (left; mirrored at the end)
    W = S['wing']; wb = Shape()
    wr, we, ww = (B.b['wingUp_L']['head'], B.b['wingUp_L']['tail'], B.b['wingFore_L']['tail'])
    wb.u(rcone(wr, we, W['rUp'][0], W['rUp'][1])).u(sphere(we, W['rUp'][1] * 1.15), 0.05 * W['rUp'][0])
    wb.u(rcone(we, ww, W['rFore'][0], W['rFore'][1]), 0.1 * W['rFore'][0]).u(sphere(ww, W['knuckle']), 0.1 * W['knuckle'])
    for i in range(4):
        b = B.b['wingF%d_L' % i]; d = b['tail'] - b['head']
        wb.u(rcone(b['head'] + d * 0.02, b['tail'], W['rFing'][0], W['rFing'][1]), 0.12 * W['knuckle'])
        wb.u(sphere(b['head'] + d * 0.3, W['rFing'][0] * 1.08), 0.03 * W['knuckle'])
    thd = norm(ww - we) * 0.6 + V(0, 0.55, 0.45)
    wb.u(rcone(ww, ww + norm(thd) * W['thumb'] * 0.5, W['rFing'][0] * 1.1, W['rFing'][0] * 0.7), 0.05 * W['knuckle'])
    S['thumbTip'] = (ww + norm(thd) * W['thumb'] * 0.5, norm(thd))
    return dict(F_body=F_body, groups=groups, F_jaw=F_jaw, jaw=jaw, F_wing=wb, hy0=hy0, F_head=head)


# =====================================================================================================================
# SKIN WEIGHTS
# =====================================================================================================================
def seg_dist(P, a, b):
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab + 1e-12), 0, 1)
    return np.linalg.norm(P - (a + np.outer(t, ab)), axis=1)


def cand_bones(lab, S, B):
    sd = lab[-1] if lab[-2:] in ('_L', '_R') else None
    nk = [n for n in ('neck0', 'neck1', 'neck2', 'neck3') if n in B.b]
    tails = [n for n in B.order if n.startswith('tail')]
    if lab == 'torso': return ['pelvis', 'spine', 'chest', nk[0], tails[0], 'thigh_L', 'thigh_R', 'upperarm_L', 'upperarm_R']
    if lab == 'neck': return ['chest'] + nk + ['head']
    if lab in ('head', 'ring'): return ['head', nk[-1]]
    if lab == 'fabric': return ['chest', nk[0], nk[1] if len(nk) > 1 else nk[0]]
    if lab == 'tail': return ['pelvis'] + tails
    if lab.startswith('leg_'): return ['thigh_' + sd, 'shin_' + sd, 'foot_' + sd, 'pelvis']
    if lab.startswith('foot_'): return ['foot_' + sd, 'shin_' + sd]
    if lab.startswith('arm_'): return ['upperarm_' + sd, 'forearm_' + sd, 'hand_' + sd, 'chest']
    if lab.startswith('hand_'): return ['hand_' + sd, 'forearm_' + sd]
    if lab.startswith('fing'): i = lab[4]; return ['fing%sa_%s' % (i, sd), 'fing%sb_%s' % (i, sd), 'hand_' + sd]
    if lab.startswith('thumb'): return ['thumba_' + sd, 'thumbb_' + sd, 'hand_' + sd]
    raise KeyError(lab)


def weights_for(P, cands, B, p=5.0, rigid=None):
    if rigid: return [(rigid, np.ones(len(P), f32))]
    D = np.stack([seg_dist(P, B.b[n]['head'], B.b[n]['tail']) for n in cands], 1)
    W = 1.0 / (D ** p + 1e-6)
    return [(n, W[:, i]) for i, n in enumerate(cands)]


def finalize_weights(Wl, n):
    """Wl: list of (bone, w(n,)) possibly repeated -> top 4 normalized dict bone -> (idx, w)"""
    names = sorted(set(b for b, _ in Wl)); ix = {b: i for i, b in enumerate(names)}
    M = np.zeros((n, len(names)), f32)
    for b, w in Wl: M[:, ix[b]] += w
    if M.shape[1] > 4:
        k = np.argsort(-M, 1)[:, 4:]; np.put_along_axis(M, k, 0, 1)
    M /= M.sum(1, keepdims=True) + 1e-12
    M[M < 0.01] = 0; M /= M.sum(1, keepdims=True) + 1e-12
    return names, M


# =====================================================================================================================
# PARTS (mesh accumulator)
# =====================================================================================================================
class Part:
    def __init__(self, name, mat):
        self.name = name; self.mat = mat; self.v = []; self.f = []; self.col = []; self.uv = [[], [], [], []]; self.W = []   # W: list of (n, names, M)
    def add(self, v, faces, col, names, M, uvs=None):
        o = sum(len(x) for x in self.v)
        self.v.append(np.asarray(v, f32)); self.f.extend([[i + o for i in fc] for fc in faces])
        self.col.append(np.asarray(col, f32))
        n = len(v)
        for k in range(4): self.uv[k].append(np.zeros((n, 2), f32) if uvs is None or k >= len(uvs) or uvs[k] is None else np.asarray(uvs[k], f32))
        self.W.append((names, M))
    def rigid(self, v, faces, col, bone, uvs=None):
        self.add(v, faces, col, [bone], np.ones((len(v), 1), f32), uvs)


def build(S):
    t0 = time.time()
    B = build_skeleton(S); K = sculpt(S, B); C = S['col']; hk = S['hk']; hp = S['hp']; H = S['head']; J = S['J']
    c = {k: HEX(v) for k, v in C.items()}
    parts = {}
    def P_(name, mat):
        if name not in parts: parts[name] = Part(name, mat)
        return parts[name]

    # ------------------------------------------------ centerline (tail tip -> head) for belly plates, dorsal blades, gulp
    nk = [J[n] for n in ('neck0', 'neck1', 'neck2', 'neck3') if n in J]
    cl = [np.array(p, f32) for p in reversed(S['tail'])] + [np.array(J[n], f32) for n in ('hip', 'spine', 'chest')] + [np.array(p, f32) for p in nk] + [np.array(J['head0'], f32)]
    clp = []
    for i in range(len(cl) - 1):
        for t in np.linspace(0, 1, 12, endpoint=False): clp.append(cl[i] * (1 - t) + cl[i + 1] * t)
    clp.append(cl[-1]); clp = np.array(clp, f32)
    cls = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(clp, axis=0), axis=1))]).astype(f32)
    clt = np.gradient(clp, axis=0); clt /= np.linalg.norm(clt, axis=1, keepdims=True)
    cld = np.stack([np.zeros(len(clt)), clt[:, 2], -clt[:, 1]], 1).astype(f32)     # dorsal (in the yz plane)
    cld /= np.linalg.norm(cld, axis=1, keepdims=True) + 1e-9
    sNeck0 = float(cls[len(S['tail']) * 12 + 2 * 12])      # s at the chest joint
    S['s_chest'] = sNeck0; S['s_head'] = float(cls[-1])

    def nearest_cl(Pv, soft=None):
        idx = np.zeros(len(Pv), np.int64); best = np.full(len(Pv), 1e9, f32)
        for i in range(0, len(clp)):
            d = np.einsum('ij,ij->i', Pv - clp[i], Pv - clp[i]); m = d < best; best[m] = d[m]; idx[m] = i
        if soft is None: return idx
        # soft arc length: a softmin-weighted s over all samples (continuous: no jumps where two parts of the line are equidistant)
        acc = np.zeros(len(Pv), f32); wsum = np.zeros(len(Pv), f32); b = np.sqrt(best)
        for i in range(0, len(clp)):
            d = np.sqrt(np.einsum('ij,ij->i', Pv - clp[i], Pv - clp[i]))
            w = np.exp(-((d - b) / soft) ** 2); acc += w * cls[i]; wsum += w
        return idx, acc / wsum

    # ------------------------------------------------ BODY
    F = K['F_body']
    lo = np.array([-4.5, -0.3, -10.5], f32) if S['who'] == 'dad' else np.array([-1.6, -0.12, -3.1], f32)
    hi = np.array([7.0, 16.2, 6.5], f32) if S['who'] == 'dad' else np.array([1.9, 3.6, 2.6], f32)
    v, q = mesh_sdf(F, lo, hi, S['h'])
    v[:, 1] = np.maximum(v[:, 1], 0.0)
    Lap = laplacian(len(v), q)
    def msmooth(x, it):   # (finish) smooth a per-vertex mask over the mesh: the normal-based masks were streaky on the belly sides
        for _ in range(it): x = Lap @ x
        return np.asarray(x, f32)
    print('  body', len(v), 'verts', '%.1fs' % (time.time() - t0))
    n = vnormals(v, q)
    gd = np.stack([g(v) for (_, g, _) in K['groups']], 1)
    labs = [l for (l, _, _) in K['groups']]
    lab = np.array(labs)[np.argmin(gd, 1)]
    # weights
    Wl = []
    for L in sorted(set(lab)):
        m = lab == L; Pm = v[m]
        cands = cand_bones(L, S, B)
        ws = weights_for(Pm, cands, B, p=5.0)
        if L == 'head' or L == 'ring':
            zl = (Pm[:, 2] - J['head0'][2]) / hk; yl = (Pm[:, 1] - J['head0'][1]) / hk
            kneck = sstep(-0.35, -1.05, zl) * sstep(0.6, -0.4, yl) * 0.85
            ws = [('head', 1 - kneck), (cands[1], kneck)]
        for b, w in ws:
            full = np.zeros(len(v), f32); full[m] = w; Wl.append((b, full))
    # the ring and the fabric weights: only where those labels won
    names, M = finalize_weights(Wl, len(v))
    # ---- colours + masks
    ci, sAlong = nearest_cl(v, soft=0.35 * hk / (1.0 if S['who'] == 'dad' else 1.0)); dors = cld[ci]
    ndot = np.einsum('ij,ij->i', n, dors)
    belly = sstep(-0.25, -0.6, ndot) * sstep(0.85, 0.55, np.abs(n[:, 0]))
    belly *= np.isin(lab, ['torso', 'neck', 'tail']).astype(f32)
    belly = msmooth(belly, 10)
    # (finish) the head mask (UV3.x): no lava glow / gulp bulge on the head (only the throat glows)
    li = labs.index('head'); ln = labs.index('neck')
    headm = msmooth(sstep(0.1 * hk, -0.1 * hk, gd[:, li] - gd[:, ln]) * (lab != 'fabric'), 6)
    # keep the belly off the shoulders / arms joints
    mott = fbm(v / hk, 1.6, 3, 3)
    base = c['body'][None] * (0.92 + 0.16 * mott[:, None])
    dorsal = msmooth(sstep(0.1, 0.85, ndot) * np.isin(lab, ['torso', 'neck', 'tail', 'head']).astype(f32), 6)
    col = base * (1 - dorsal[:, None] * 0.55) + c['back'][None] * dorsal[:, None] * 0.55
    bel = c['belly'][None] * (0.95 + 0.08 * mott[:, None])
    col = col * (1 - belly[:, None]) + bel * belly[:, None]
    # head underside / chin cream, the inner mouth (palate), nostrils
    hl = lab == 'head'
    yl = (v[:, 1] - J['head0'][1]) / hk
    palate = hl & (n[:, 1] < -0.55) & (yl < H['mouthY'] + 0.06)
    pal = sstep(-0.55, -0.85, n[:, 1]) * palate
    col = col * (1 - pal[:, None]) + c['mouth'][None] * pal[:, None]
    wet = msmooth(pal.astype(f32), 2)
    lip = hl & (yl < H['mouthY'] + 0.12) & ~palate
    col[lip] = col[lip] * 0.85 + c['belly'][None] * 0.15
    for sg in (1, -1):
        nc, nr = H['nostril']; ncc = hp((sg * nc[0], nc[1], nc[2])) + hk * np.array([sg * 0.02, 0.05, 0.13 * S['snoutK']], f32)
        dn = np.linalg.norm(v - ncc, axis=1) / (nr * hk)
        k = sstep(0.95, 0.6, dn)[:, None]; col = col * (1 - k) + c['nostril'][None] * k
    # knuckles / toes slightly lighter, finger pads (palm side) belly colour
    hand = np.array([l.startswith(('hand', 'fing', 'thumb')) for l in lab])
    for sd in ('L', 'R'):
        f, u, sx, pc = S['handF'][sd]
        m = hand & np.array([l.endswith(sd) for l in lab])
        pad = sstep(0.1, -0.5, n[m] @ u)
        col[m] = col[m] * (1 - pad[:, None] * 0.7) + c['belly2'][None] * pad[:, None] * 0.7
    footm = np.array([l.startswith('foot') for l in lab]) & (n[:, 1] < -0.4)
    col[footm] = col[footm] * 0.4 + c['belly2'][None] * 0.6
    flour = np.zeros(len(v), f32); soot = np.zeros(len(v), f32); fabric = np.zeros(len(v), f32); ring = np.zeros(len(v), f32)
    if S['who'] == 'dad':
        fc = S['flour']['c']
        # the flour patch: centre on the chest surface (march forward from inside)
        p0 = np.array([[fc[0], fc[1], 0.0]], f32)
        for _ in range(60):
            if F(p0)[0] > 0: break
            p0[0, 2] += 0.05
        cen = p0[0]; S['flourC'] = cen
        nz = fbm(v * 1.3, 1.0, 4, 11)
        d = np.linalg.norm((v - cen) * np.array([1.0, 0.85, 1.0], f32), axis=1) + (nz - 0.5) * 0.9
        flour = sstep(S['flour']['r'] + 0.3, S['flour']['r'] - 0.15, d) * (0.72 + 0.28 * fbm(v * 2.5, 1.0, 3, 13))
        nzs = fbm(v * 4.0, 1.0, 2, 17)   # (finish) soft dusting around the patch (the old hard-threshold speckles smeared along the quads)
        flour = np.maximum(flour, sstep(0.62, 0.78, nzs) * sstep(S['flour']['r'] + 0.6, S['flour']['r'], d) * sstep(0.1, 0.3, n[:, 2]) * 0.6)
        for (dx, dy, rr) in [(1.05, 0.55, 0.28), (-0.75, -0.75, 0.22), (0.95, -0.95, 0.18), (-1.05, 0.65, 0.16), (0.25, -1.45, 0.2), (1.5, 0.0, 0.12)]:
            dd = np.linalg.norm(v - (cen + np.array([dx, dy, 0], f32)), axis=1) + (nz - 0.5) * 0.35
            flour = np.maximum(flour, sstep(rr + 0.07, rr - 0.06, dd) * sstep(0.1, 0.3, n[:, 2]))
        # a floury hand print on the belly (Dad's a baker): the palm + 4 fingers
        hpc = cen + np.array([-0.55, -2.05, 0], f32)
        hp2 = np.array([[hpc[0], hpc[1], 0.0]], f32)
        for _ in range(80):
            if F(hp2)[0] > 0: break
            hp2[0, 2] += 0.05
        hpc = hp2[0]
        # (finish) 1.5x bigger with soft edges: at the old size the fingers were ~1 mesh cell wide and smeared into streaks
        hk_ = 1.5; pr = np.linalg.norm((v - hpc) * np.array([1.0, 1.15, 1.0], f32), axis=1) / hk_
        hm = sstep(0.38, 0.26, pr)
        for k, (fx, fy) in enumerate([(-0.3, 0.42), (-0.1, 0.52), (0.1, 0.52), (0.3, 0.44)]):
            hm = np.maximum(hm, sstep(0.12, 0.06, seg_dist(v, hpc + hk_ * np.array([fx * 0.8, fy * 0.6, 0], f32), hpc + hk_ * np.array([fx * 1.25, fy * 1.3, 0], f32)) / hk_))
        hm = np.maximum(hm, sstep(0.12, 0.06, seg_dist(v, hpc + hk_ * np.array([0.3, -0.1, 0], f32), hpc + hk_ * np.array([0.62, 0.22, 0], f32)) / hk_))
        flour = np.maximum(flour, hm * 0.85 * sstep(0.15, 0.35, n[:, 2]))
        flour *= np.isin(lab, ['torso', 'neck']).astype(f32)
        # (finish) the flour is NOT baked into the colour any more: the shader paints it (option flour 0..1, so the lines before
        # the reveal can hide it). The mask carries the powder's density variation.
        flour = msmooth(np.clip(flour * (0.85 + 0.15 * fbm(v * 6, 1, 2, 5)), 0, 1).astype(f32), 2)
    if H['soot']:
        # where the eyebrows were: a ragged CHARCOAL smudge over each brow ridge, a bald singed-pink core, char flecks around
        nz = fbm(v / hk * 2.2, 1.0, 4, 21); nz2 = fbm(v / hk * 9.0, 1.0, 2, 23)
        core = np.zeros(len(v), f32)
        for sg in (1, -1):
            bc = hp((sg * (H['brow'][0][0] + 0.02), H['brow'][0][1] + 0.1, H['brow'][0][2] - 0.02))
            d = np.linalg.norm((v - bc) / hk * np.array([0.72, 1.3, 0.95], f32), axis=1)
            # (review: the old wide charcoal band read as THICK eyebrows. Now: a big bald singed-pink patch, only a thin ragged
            #  char rim + flecks around it, so the brow reads as 'burnt OFF', not 'bushy')
            ring_ = sstep(0.9, 0.72, d + (nz - 0.5) * 0.5) * (1 - sstep(0.6, 0.5, d + (nz - 0.5) * 0.5))
            ring_ = ring_ * sstep(-0.3, 0.05, (v[:, 1] - bc[1]) / hk)   # (no char line right over the eye: it read as a frowning brow)
            soot = np.maximum(soot, ring_ * 0.95 * hl)
            core = np.maximum(core, sstep(0.66, 0.48, d + (nz - 0.5) * 0.18) * hl)
            fleck = (nz2 > 0.7) & (d < 1.1) & (d > 0.62) & hl
            soot = np.maximum(soot, fleck * 0.7)
        # a soot streak back over the forehead (the flame went over his head)
        d = seg_dist(v, hp((0, 1.2, 1.05)), hp((0, 1.5, -0.1))) / hk
        soot = np.maximum(soot, sstep(0.3, 0.1, d + (nz - 0.5) * 0.35) * hl * 0.5)
        k = soot[:, None] * 0.85
        col = col * (1 - k) + c['soot'][None] * k * (0.8 + 0.4 * nz2[:, None])
        k = core[:, None] * 0.9
        col = col * (1 - k) + c['singe'][None] * k
        soot = np.maximum(soot, core)     # (the shader: no scales, matte, on the soot and the bald core)
    if H.get('singeMask'):
        # (finish) Daniel's 'slightly burnt brows' at the end: a MASK only (soot channel); the shader paints it with option singe 0..1
        nz = fbm(v / hk * 2.2, 1.0, 4, 21)
        for sg in (1, -1):
            bc = hp((sg * (H['brow'][0][0] + 0.02), H['brow'][0][1] + 0.08, H['brow'][0][2]))
            d = np.linalg.norm((v - bc) / hk * np.array([0.8, 1.4, 1.0], f32), axis=1)
            soot = np.maximum(soot, sstep(0.55, 0.3, d + (nz - 0.5) * 0.3) * hl)
        soot = msmooth(soot, 2)
    if S.get('hood'):
        fabric = (lab == 'fabric').astype(f32)
        fb = fabric > 0
        col[fb] = c['fabric'] * (0.92 + 0.1 * mott[fb, None])
        belly[fb] = 0
    uv0 = np.stack([belly, sAlong], 1); uv1 = np.stack([flour, soot], 1); uv2 = np.stack([fabric, ring], 1); uv3 = np.stack([headm, wet], 1)
    body = P_('body', 'skin')
    body.add(v, q.tolist(), col, names, M, [uv0, uv1, uv2, uv3])
    S['F'] = F

    # ------------------------------------------------ JAW
    Fj = K['F_jaw']
    jl = hp((-1.0, -1.15, -1.0)); jh = hp((1.0, H['mouthY'] + 0.05, 2.95))
    jl[0] = J['head0'][0] - 1.05 * hk; jh[0] = J['head0'][0] + 1.05 * hk
    vj, qj = mesh_sdf(Fj, jl, jh, S['h'] * 0.7)
    nj = vnormals(vj, qj)
    yl = (vj[:, 1] - J['head0'][1]) / hk; zl = (vj[:, 2] - J['head0'][2]) / hk
    colj = np.tile(c['body'], (len(vj), 1)) * (0.94 + 0.12 * fbm(vj / hk, 1.6, 3, 3))[:, None]
    under = sstep(-0.3, -0.75, nj[:, 1]) * sstep(0.55, 0.85, 1 - np.abs(nj[:, 0]))
    colj = colj * (1 - under[:, None]) + c['belly'][None] * under[:, None]
    inner = (nj[:, 1] > 0.45) & (yl > H['mouthY'] - 0.2)
    colj[inner] = c['mouth']
    wetj = sstep(0.3, 0.6, nj[:, 1]) * (yl > H['mouthY'] - 0.25)
    # throat (the back, under the skull): weighted head / jaw so it stretches
    wthroat = sstep(0.35, -0.25, zl)
    namesj = ['jaw', 'head']; Mj = np.stack([1 - wthroat * 0.6, wthroat * 0.6], 1)
    jp = P_('body', 'skin')
    zero2 = np.zeros((len(vj), 2), f32)
    uvj0 = np.stack([under * 0.0, np.full(len(vj), S['s_head'], f32)], 1)
    jp.add(vj, qj.tolist(), colj, namesj, Mj, [uvj0, zero2, zero2, np.stack([np.ones(len(vj), f32), wetj], 1)])
    print('  jaw', len(vj))

    # ------------------------------------------------ TONGUE (finish): its own mesh on 3 bones (tongue0..2 on the jaw), lying on the
    # floor of the mouth at rest; pose() pushes it out for Daniel's 'spicy' face, curls it in the roar
    tg = H['tongue']; ta = np.array(hp(tg['a']), f32); tb = np.array(hp(tg['b']), f32)
    NT = 28; st = np.linspace(0, 1, NT)
    path = ta[None] + (tb - ta)[None] * st[:, None]
    path[:, 1] += (np.sin(st * np.pi) * 0.025 * hk).astype(f32)          # a soft hump
    wT = tg['w'] * hk
    radT = wT * (1 - st ** 7) ** 0.5 * (1 - 0.28 * st) + 0.004 * hk
    radT[0] = wT * 0.85
    tv, tf, ts = tube(path, radT, 20, cap_tip=True, cap_base=True, up=(0, 1, 0), squash=tg['th'])
    # the centre groove on the top and a lighter tip (vertex colour); the top is the -B side (B = T x N = -y for T = +z)
    ang = np.concatenate([np.tile(np.arange(20) * 2 * np.pi / 20, NT), [0.0, 0.0]])
    sT = np.concatenate([np.repeat(ts, 20), [1.0, 0.0]])
    top = np.concatenate([np.ones(NT * 20), [1.0, 0.0]]) * (np.sin(ang) < 0)
    groove = np.exp(-((np.cos(ang)) / 0.18) ** 2) * top
    tv[:NT * 20] = tv[:NT * 20] + np.array([0, -1, 0], f32)[None] * (groove[:NT * 20, None] * 0.025 * hk * (1 - sT[:NT * 20, None]) ** 0.3)
    colT = c['tongue'][None] * (0.92 + 0.1 * sT[:, None]) * (1 - 0.22 * groove[:, None])
    colT = colT * (1 - 0.25 * (1 - top[:, None]))     # the underside darker
    wt = [np.clip(1 - np.abs(sT * 3 - (i + 0.5)), 0, 1) for i in range(3)]
    wt[0] = np.where(sT < 0.5 / 3, 1.0, wt[0]); wt[2] = np.where(sT > 2.5 / 3, 1.0, wt[2])
    wj = np.clip(1 - sT / 0.1, 0, 1) * 0.6
    MT = np.stack([wj] + [w * (1 - wj) for w in wt], 1).astype(f32); MT /= MT.sum(1, keepdims=True)
    P_('tongue', 'tongue').add(tv, tf, colT, ['jaw', 'tongue0', 'tongue1', 'tongue2'], MT)

    # ------------------------------------------------ WINGS (arm SDF + membranes), left then mirrored
    W = S['wing']; Fw = K['F_wing']
    wl = np.array([0.0, -1.0, -1.0], f32); wh = np.array([0.0, 0.0, 0.0], f32)
    pts = np.array([B.b[n_]['head'] for n_ in B.order if n_.startswith('wing') and n_.endswith('_L')] +
                   [B.b[n_]['tail'] for n_ in B.order if n_.startswith('wing') and n_.endswith('_L')], f32)
    wl = pts.min(0) - W['rUp'][0] * 1.6; wh = pts.max(0) + W['rUp'][0] * 1.6
    vw, qw = mesh_sdf(Fw, wl, wh, S['h'] * 0.6)
    nw = vnormals(vw, qw)
    wnames = ['wingUp_L', 'wingFore_L', 'wingHand_L'] + ['wingF%d_L' % i for i in range(4)]
    ws = weights_for(vw, wnames, B, p=6.0)
    namesw, Mw = finalize_weights(ws, len(vw))
    colw = np.tile(c['body'], (len(vw), 1)) * (0.88 + 0.14 * fbm(vw / hk, 2, 3, 4))[:, None]
    colw = colw * (1 - 0.35 * sstep(0.0, 0.9, nw[:, 1])[:, None]) + c['back'][None] * 0.35 * sstep(0.0, 0.9, nw[:, 1])[:, None]
    # membranes
    mv, mf, mc, mW = membranes(S, B, c)
    for sd, sg in (('L', 1), ('R', -1)):
        mm = np.array([sg, 1, 1], f32)
        vv = vw * mm; qq = qw if sg > 0 else qw[:, ::-1]
        nm = [x.replace('_L', '_' + sd) for x in namesw]
        z2 = np.zeros((len(vv), 2), f32)
        P_('body', 'skin').add(vv, qq.tolist(), colw, nm, Mw, [np.stack([np.zeros(len(vv)), np.full(len(vv), -5.0)], 1).astype(f32), z2, z2])
        vm = mv * mm; fm = mf if sg > 0 else [fc[::-1] for fc in mf]
        names_m = [x.replace('_L', '_' + sd) for x in mW[0]]
        uvm = np.zeros((len(vm), 2), f32)
        P_('membrane', 'membrane').add(vm, fm, mc, names_m, mW[1], [mW[2], uvm, uvm])
    print('  wings', len(vw), len(mv))

    # ------------------------------------------------ EYES, LIDS, GLINTS
    ec, er = H['eye']; er = er * hk
    for sd, sg in (('L', 1), ('R', -1)):
        cc = hp((sg * ec[0], ec[1], ec[2])); d = norm((sg * H['eyeDir'][0], H['eyeDir'][1], H['eyeDir'][2]))
        ev, eq, tp = uvsphere(cc, er, 64, 40, axis=d)
        th = tp[:, 0]
        bul = 1 + 0.07 * sstep(0.62, 0.0, th)
        ev = cc + (ev - cc) * bul[:, None]
        ri, rp = (0.58, 0.27) if S['who'] == 'dad' else (0.62, 0.3)
        colE = np.tile(c['sclera'], (len(ev), 1)) * (1 - 0.12 * sstep(0.9, 1.8, th))[:, None]
        irisT = sstep(ri, ri - 0.05, th)
        ig = c['iris2'] * (1 - sstep(rp, ri, th))[:, None] + c['iris'] * sstep(rp, ri, th)[:, None]
        ig = ig * (1 - 0.55 * sstep(ri - 0.12, ri - 0.01, th))[:, None]          # limbal ring
        # radial streaks
        ig = ig * (0.85 + 0.25 * (0.5 + 0.5 * np.sin(tp[:, 1] * 23 + np.sin(tp[:, 1] * 7) * 2)))[:, None] ** 0.5
        colE = colE * (1 - irisT[:, None]) + ig * irisT[:, None]
        pk = sstep(rp, rp - 0.03, th)[:, None]; colE = colE * (1 - pk) + c['pupil'][None] * pk
        P_('eye', 'eye').rigid(ev, eq, colE, 'eye_' + sd)
        up = norm(V(0, 1, 0) - d * d[1])
        g1 = cc + norm(d * 1.0 + up * 0.55 + np.cross(up, d) * 0.25 * sg) * er * 1.075
        gv, gq, _ = uvsphere(g1, er * 0.11, 10, 6, axis=d)
        P_('glint', 'glint').rigid(gv, gq, np.ones((len(gv), 3), f32), 'eye_' + sd)
        g2 = cc + norm(d * 1.0 - up * 0.35 - np.cross(up, d) * 0.3 * sg) * er * 1.075
        gv, gq, _ = uvsphere(g2, er * 0.05, 8, 5, axis=d)
        P_('glint', 'glint').rigid(gv, gq, np.ones((len(gv), 3), f32), 'eye_' + sd)
        # lids: closed in the rest pose (the upper covers to 8 deg below the equator, the lower up to it); pose() opens them
        side = norm(np.cross(up, d))
        for kind, axis, thc in (('U', up, math.radians(98)), ('D', -up, math.radians(82))):
            lv_o, lq, ltp = uvsphere(cc, er * 1.13, 48, 18, axis=axis, th0=0, th1=thc, closed_phi=True)
            lv_i, _, _ = uvsphere(cc, er * 1.045, 48, 18, axis=axis, th0=0, th1=thc, closed_phi=True)
            nv_ = len(lv_o); faces = [list(fc) for fc in lq] + [[i + nv_ for i in fc[::-1]] for fc in lq]
            ring0 = 18 * 48
            for j in range(48):
                a = ring0 + j; b = ring0 + (j + 1) % 48
                faces.append([a, b, b + nv_, a + nv_] if kind == 'U' else [a, b, b + nv_, a + nv_])
            lv = np.vstack([lv_o, lv_i])
            # a thicker rounded lid rim: push the last two rings outward a little
            thv = np.concatenate([ltp[:, 0], ltp[:, 0]])
            rim = sstep(thc - 0.35, thc, thv)
            lv = cc + (lv - cc) * (1 + 0.04 * rim)[:, None]
            colL = np.tile(c['body'], (len(lv), 1)) * (1 - 0.3 * rim[:, None])
            if S['who'] == 'dad' and kind == 'U':
                colL = colL * 0.75 + c['singe'][None] * 0.25
            P_('lids', 'skin').rigid(lv, faces, colL, 'lid%s_%s' % (kind, sd), [np.zeros((len(lv), 2), f32), np.zeros((len(lv), 2), f32), np.zeros((len(lv), 2), f32)])
        S.setdefault('eyes', {})[sd] = dict(c=cc.tolist(), d=d.tolist(), up=up.tolist(), side=side.tolist(), r=float(er))

    # ------------------------------------------------ HORNS, FRILLS
    for hn in H['horns']:
        for sd, sg in (('L', 1), ('R', -1)):
            b0 = hp((sg * hn['base'][0], hn['base'][1], hn['base'][2]))
            pts_ = [b0 + hk * np.array([sg * p[0], p[1], p[2]], f32) for p in hn['pts']]
            path = bez(pts_, 22); r0 = hn['r'] * hk
            rad = r0 * (1 - np.linspace(0, 1, 22) ** 1.15) + r0 * 0.04
            hv, hf, hs_ = tube(path, rad, 16, ribs=hn['ribs'])
            sv = np.concatenate([np.repeat(hs_, 16), [1.0, 0.0]])
            colH = c['hornBase'][None] * (1 - sstep(0.0, 0.55, sv))[:, None] + c['horn'][None] * sstep(0.0, 0.55, sv)[:, None]
            # sink the base into the skull
            hv = hv - norm(pts_[1] - pts_[0]) * r0 * 0.5
            P_('ivory', 'ivory').rigid(hv, hf, colH, 'head')
    for (fb, fd, fr) in H['frills']:
        for sd, sg in (('L', 1), ('R', -1)):
            b0 = hp((sg * fb[0], fb[1], fb[2])); d = hk * np.array([sg * fd[0], fd[1], fd[2]], f32)
            path = bez([b0, b0 + d * 0.5 + V(0, 0.05, 0) * hk, b0 + d], 10)
            hv, hf, hs_ = tube(path, fr * hk * (1 - np.linspace(0, 1, 10) ** 0.9) + 0.01 * hk, 10, squash=0.3, up=(sg, 0, 0))
            sv = np.concatenate([np.repeat(hs_, 10), [1.0, 0.0]])
            colF = c['spikeBase'][None] * (1 - sv[:, None]) + c['spike'][None] * sv[:, None]
            P_('spikes', 'spike').rigid(hv, hf, colF, 'head')

    # ------------------------------------------------ TEETH (fitted to the upper lip outline)
    td = H['teeth']; Fh = K['groups'][2][1]
    def lip_x(z, y):
        xs = np.linspace(0, 1.3 * hk, 300).astype(f32)
        Pq = np.stack([J['head0'][0] + xs, np.full_like(xs, y), np.full_like(xs, z)], 1)
        d = Fh(Pq); ins = np.where(d < 0)[0]
        return xs[ins[-1]] if len(ins) else None
    yT = float(K['hy0'] + 0.01 * hk)
    zs = np.linspace(J['head0'][2] + 0.75 * hk, J['head0'][2] + 2.95 * hk * S['snoutK'], 40)
    edge = [(z, lip_x(z, yT + 0.02 * hk)) for z in zs]; edge = [(z, x) for z, x in edge if x is not None]
    S['lip'] = edge
    if edge:
        ez = np.array([e[0] for e in edge]); ex = np.array([e[1] for e in edge])
        def tooth(z, L, r, inset, rigid='head', down=True, hook=0.0, side=1):
            x = float(np.interp(z, ez, ex)) - inset
            b = np.array([side * x, yT + (0.06 * hk if down else -0.1 * hk), z], f32)
            dirv = V(0, -1 if down else 1, 0)
            tip = b + dirv * L + V(0, 0, hook)
            path = bez([b, b + dirv * L * 0.6, tip], 6)
            tv, tf, ts = tube(path, r * (1 - np.linspace(0, 1, 6) ** 1.3) + r * 0.08, 10)
            sv = np.concatenate([np.repeat(ts, 10), [1.0, 0.0]])
            colT = c['claw'][None] * (0.92 + 0.08 * sv[:, None])
            P_('ivory', 'ivory').rigid(tv, tf, colT, rigid)
        for side in (1, -1):
            fz, fL, fr = td['fang']
            tooth(J['head0'][2] + fz * hk * S['snoutK'], fL * hk * 1.8 if S['who'] == 'dad' else fL * hk * 1.3, fr * hk * 1.3, 0.09 * hk, side=side, hook=-0.03 * hk)
            for i in range(td['n']):
                z = J['head0'][2] + hk * (0.95 + i * (fz - 1.05) / max(1, td['n'])) * S['snoutK']
                tooth(z, td['small'] * hk * (0.8 + 0.4 * ((i % 2) == 0)), 0.05 * hk, 0.08 * hk, side=side)
            if S['who'] == 'dad':
                tooth(J['head0'][2] + (fz + 0.35) * hk, 0.13 * hk, 0.05 * hk, 0.12 * hk, side=side)
        # lower teeth (on the jaw, pointing up, inside the upper lip)
        if td['lower']:
            for side in (1, -1):
                for i in range(td['lower']):
                    z = J['head0'][2] + hk * (1.2 + i * 0.22)
                    x = float(np.interp(z, ez, ex)) - 0.2 * hk
                    b = np.array([side * x, yT - 0.1 * hk, z], f32)
                    path = bez([b, b + V(0, 0.07, 0) * hk, b + V(0, 0.14 + 0.03 * (i % 2), 0.01) * hk], 5)
                    tv, tf, ts = tube(path, 0.045 * hk * (1 - np.linspace(0, 1, 5) ** 1.3) + 0.004, 8)
                    P_('ivory', 'ivory').rigid(tv, tf, np.tile(c['claw'], (len(tv), 1)), 'jaw')

    # ------------------------------------------------ CLAWS (fingers, thumbs, toes, wing thumbs / tips)
    def claw(base, d, down, L, r, bone, curve=0.55):
        d = norm(d); down = norm(down - d * (down @ d))
        p1 = base + d * L * 0.45; p2 = base + d * L * 0.8 + down * L * curve * 0.35; p3 = base + d * L * 0.95 + down * L * curve
        path = bez([base - d * r * 0.4, p1, p2, p3], 10)
        cv, cf, cs = tube(path, r * (1 - np.linspace(0, 1, 10) ** 1.2) + r * 0.05, 12, squash=0.85, up=np.cross(d, down))
        sv = np.concatenate([np.repeat(cs, 12), [1.0, 0.0]])
        colC = c['clawBase'][None] * (1 - sstep(0.0, 0.45, sv))[:, None] + c['claw'][None] * sstep(0.0, 0.45, sv)[:, None]
        P_('ivory', 'ivory').rigid(cv, cf, colC, bone)
    A = S['arm']; Hn = A['hand']
    for sd in ('L', 'R'):
        f, u, sx, pc = S['handF'][sd]
        for i, fg in enumerate(Hn['fingers']):
            b = B.b['fing%db_%s' % (i, sd)]; d = b['tail'] - b['head']
            claw(b['tail'] - norm(d) * fg[3] * 0.35, d, -u, Hn['clawL'], fg[3] * 0.62, 'fing%db_%s' % (i, sd))
        b = B.b['thumbb_' + sd]; d = b['tail'] - b['head']
        claw(b['tail'] - norm(d) * Hn['thumb'][3] * 0.35, d, -u, Hn['clawL'] * 0.85, Hn['thumb'][3] * 0.6, 'thumbb_' + sd)
        Lg = S['leg']
        for (tip, d) in S['toes'][sd]:
            claw(tip - d * Lg['toeR'] * 0.1 + V(0, Lg['toeR'] * 0.15, 0), d, V(0, -1, 0), Lg['clawL'], Lg['toeR'] * 0.7, 'foot_' + sd, curve=0.45)
        tt, td_ = S['thumbTip']; mm = np.array([1 if sd == 'L' else -1, 1, 1], f32)
        claw((tt - td_ * W['rFing'][0] * 0.3) * mm, td_ * mm, V(0, -0.3, 1), W['thumb'] * 0.7, W['rFing'][0] * 0.75, 'wingHand_' + sd)
        for i in range(4):
            b = B.b['wingF%d_%s' % (i, sd)]; d = b['tail'] - b['head']
            if i == 0: claw(b['tail'] - norm(d) * W['rFing'][1], d, V(0, -1, 0), W['thumb'] * 0.35, W['rFing'][1] * 1.6, 'wingF0_' + sd)

    # ------------------------------------------------ DORSAL BLADES (head -> tail tip)
    sp = S['spikes']; F = S['F']
    hs3 = sp['h']
    sTail = cls[len(S['tail']) * 12]; sHead = cls[-1]
    s_list = np.arange(1.2 * hk, sHead - 0.35 * hk, (0.62 if S['who'] == 'dad' else 0.16))
    for sv_ in s_list:
        i = int(np.searchsorted(cls, sv_)); i = min(i, len(clp) - 1)
        p = clp[i]; d = cld[i]; t = clt[i]
        if sp['gapZ'] and sp['gapZ'][0] < p[2] < sp['gapZ'][1] and p[1] < 2.0: continue     # Mia's seat (Daniel)
        # surface point along d
        q_ = p.copy(); step = 0.02 * (hk / 0.42 if S['who'] == 'dan' else 2.5)
        for _ in range(400):
            if F(q_[None])[0] > 0: break
            q_ = q_ + d * step
        # size: neck small, back big, tail tapering
        if sv_ < sTail: k = hs3[2] + (hs3[1] - hs3[2]) * (sv_ / sTail) ** 0.8
        elif sv_ < S['s_chest'] + 0.5: k = hs3[1]
        else: k = hs3[1] + (hs3[0] - hs3[1]) * min(1, (sv_ - S['s_chest']) / (sHead - S['s_chest']))
        L = k; base = q_ - d * L * 0.25
        back = -t
        path = bez([base, base + d * L * 0.55 + back * L * 0.12, base + d * L + back * L * 0.42], 8)
        bone = None
        best = 1e9
        for n_ in B.order:
            if not B.b[n_]['deform'] or not (n_.startswith(('tail', 'neck', 'pelvis', 'spine', 'chest', 'head'))): continue
            dd = seg_dist(base[None], B.b[n_]['head'], B.b[n_]['tail'])[0]
            if dd < best: best = dd; bone = n_
        rr = L * 0.42 * (1 - np.linspace(0, 1, 8) ** 1.1) + L * 0.02
        sv2, sf, ss_ = tube(path, rr, 10, squash=0.28, up=(1, 0, 0))
        svv = np.concatenate([np.repeat(ss_, 10), [1.0, 0.0]])
        colS = c['spikeBase'][None] * (1 - sstep(0.1, 0.8, svv))[:, None] + c['spike'][None] * sstep(0.1, 0.8, svv)[:, None]
        P_('spikes', 'spike').rigid(sv2, sf, colS, bone)

    # ------------------------------------------------ DRAWSTRINGS (Daniel's hoodie)
    if S.get('hood'):
        n0 = np.array(J['neck0'], f32); n1 = np.array(J['neck1'], f32); ax = norm(n1 - n0)
        for sg in (1, -1):
            a = np.array([sg * 0.11, n0[1] - 0.02, 0.0], f32)
            q_ = a.copy()
            for _ in range(200):
                if F(q_[None])[0] > 0: break
                q_[2] += 0.01
            a = q_ + V(0, 0, 0.015)
            b = a + V(sg * 0.025, -0.36, 0.08); m_ = a + V(sg * 0.01, -0.18, 0.09)
            path = bez([a, m_, b], 14)
            sv3, sf3, _ = tube(path, np.full(14, 0.022), 8)
            P_('string', 'string').rigid(sv3, sf3, np.tile(c['string'], (len(sv3), 1)), 'chest')
            ag = bez([b, b + V(0, -0.07, 0.01)], 4)
            av, af, _ = tube(ag, np.full(4, 0.03), 8)
            P_('string', 'string').rigid(av, af, np.tile(c['aglet'], (len(av), 1)), 'chest')
            # the eyelet
            ev_, eq_, _ = uvsphere(a + V(0, 0.005, -0.005), 0.032, 10, 6, axis=(0, 0, 1))
            P_('string', 'string').rigid(ev_, eq_, np.tile(c['aglet'], (len(ev_), 1)), 'chest')

    # ------------------------------------------------ GLASSES (finish): two PERFECT planar round rims (no point is projected onto the face any
    # more, so no dents and no kinks), each placed by a small search over the lens tilt / toe so the whole rim clears the face by a margin
    # and sits as close to the eye as it can; a bridge arched over the snout, temple arms back along the head to the frills, thin lenses.
    if H['rings']:
        ec, er = H['eye']; er = er * hk
        tr = er * 0.115; clear = tr * 1.15   # (the rim may rest on the snout, like nose pads, but never sink in)
        ang = np.linspace(0, 2 * np.pi, 72, endpoint=False)
        gl = {}
        def fmin(P): return float(F(np.asarray(P, f32)).min())
        for sg in (1, -1):
            cc = hp((sg * ec[0], ec[1], ec[2])); edir = norm((sg * H['eyeDir'][0], H['eyeDir'][1], H['eyeDir'][2]))
            R0 = er * 1.17; best = None
            for toe in (0.3, 0.4, 0.5):
                for tilt in (0.0, 0.1, 0.2, 0.3):
                    d0 = norm((sg * toe, 0.02, 1.0)); up0 = norm(V(0, 1, 0) - d0 * d0[1]); sd0 = norm(np.cross(up0, d0))
                    d = rot_about(d0, sd0, -tilt); up = rot_about(up0, sd0, -tilt)     # tilt > 0: the bottom of the rim comes forward
                    ring_ = cc[None] + R0 * (np.cos(ang)[:, None] * sd0[None] + np.sin(ang)[:, None] * up[None])
                    lo_, hi_ = -er * 0.3, er * 3.0
                    if fmin(ring_ + d * hi_) < clear: continue
                    for _ in range(22):
                        mid = (lo_ + hi_) * 0.5
                        if fmin(ring_ + d * mid) >= clear: hi_ = mid
                        else: lo_ = mid
                    off = max(hi_, er * 1.12 * float(edir @ d) + tr * 0.8)    # the lens plane in front of the cornea
                    cost = off + 0.5 * er * tilt + 0.3 * er * abs(toe - 0.4)
                    if best is None or cost < best[0]: best = (cost, off, d, up, sd0, toe, tilt)
            _, off, d, up, sdv, toe, tilt = best
            cen = cc + d * off
            print('  glasses', 'L' if sg > 0 else 'R', 'offset %.3f toe %.2f tilt %.2f' % (off / er, toe, tilt))
            NP = 96; aa = np.linspace(0, 2 * np.pi, NP + 1)
            pts = cen[None] + R0 * (np.cos(aa)[:, None] * sdv[None] + np.sin(aa)[:, None] * up[None]); pts[-1] = pts[0]
            fv, ff, _ = tube(pts.astype(f32), np.full(len(pts), tr), 12, cap_tip=False, cap_base=False, up=d)
            P_('frame', 'eye').rigid(fv, ff, np.tile(c['ring'], (len(fv), 1)), 'head')
            # the lens: a thin disc (slightly domed) inside the rim
            lv, lq, ltp = uvsphere(cen - d * R0 * 3.0, R0 * 3.0 * 1.0, 48, 6, axis=d, th0=0, th1=math.asin(min(0.99, (R0 - tr * 0.3) / (R0 * 3.0))))
            P_('lens', 'lens').rigid(lv, lq, np.tile(V(0.85, 0.92, 1.0), (len(lv), 1)), 'head')
            gl[sg] = dict(cen=cen, d=d, up=up, side=sdv, R=R0)
        # the bridge: from the inner top of each rim, arched up over the snout until it clears
        def rimpt(sg, a):
            g_ = gl[sg]; return g_['cen'] + g_['R'] * (math.cos(a) * g_['side'] + math.sin(a) * g_['up'])
        def inner_a(sg):   # the rim angle pointing at the other lens, 25 deg up
            g_ = gl[sg]; t_ = gl[-sg]['cen'] - g_['cen']; return math.atan2(t_ @ g_['up'], t_ @ g_['side']) + math.radians(25) * np.sign(t_ @ g_['side'])
        a_ = rimpt(1, inner_a(1)); b_ = rimpt(-1, inner_a(-1))
        rb = tr * 0.85; lift = 0.0; upb = norm(V(0, 0.55, 1.0))
        for _ in range(200):
            m_ = (a_ + b_) * 0.5 + upb * lift
            path = bez([a_, m_, b_], 24)
            if fmin(path[3:-3]) >= rb * 1.5: break
            lift += er * 0.02
        bv, bf, _ = tube(path, np.full(len(path), rb), 10)
        P_('frame', 'eye').rigid(bv, bf, np.tile(c['ring'], (len(bv), 1)), 'head')
        # the temple arms: from the outer rim back along the side of the head (held off the skin), tucked in behind the frill
        def push_out(p, m):
            q = np.array(p, f32)
            for _ in range(300):
                if F(q[None])[0] >= m: break
                gq = grad(F, q[None])[0]; q = q + norm(gq) * 0.004
            return q
        for sg in (1, -1):
            g_ = gl[sg]; o_ = rimpt(sg, math.atan2(0.25, sg * 1.0) if sg > 0 else math.pi - math.atan2(0.25, 1.0))
            ctrl = [o_, o_ - g_['d'] * er * 0.9 + V(sg, 0, 0) * er * 0.15, hp((sg * 1.06, 0.78, 0.35)), hp((sg * 1.02, 0.7, -0.32))]
            ctrl = [ctrl[0]] + [push_out(cp, tr * 1.6) for cp in ctrl[1:3]] + [ctrl[3]]
            path = bez(ctrl, 30)
            path = np.array([path[i] if i == 0 or i > 26 else push_out(path[i], tr * 1.5) for i in range(len(path))], f32)
            for _ in range(3): path[1:-1] = path[1:-1] * 0.5 + (path[:-2] + path[2:]) * 0.25
            tv2, tf2, _ = tube(path, np.full(len(path), tr * 0.8), 10)
            P_('frame', 'eye').rigid(tv2, tf2, np.tile(c['ring'], (len(tv2), 1)), 'head')
            hv_, hq_, _ = uvsphere(o_, tr * 1.25, 12, 8, axis=g_['d'])     # the hinge
            P_('frame', 'eye').rigid(hv_, hq_, np.tile(c['ring'] * 1.3, (len(hv_), 1)), 'head')
        S['glasses'] = {('L' if k > 0 else 'R'): dict(c=v_['cen'].tolist(), d=v_['d'].tolist(), r=float(v_['R'])) for k, v_ in gl.items()}

    # ------------------------------------------------ TEARS (finish; Daniel's spicy face): a wet line along each lower lid (on the lid bone)
    # and a drop on a bone of its own that pose() slides down the cheek; the shader shows them with option tears 0..1
    if S['who'] == 'dan':
        ec, er = H['eye']; er = er * hk; tp_all = {}
        for sd, sg in (('L', 1), ('R', -1)):
            e = S['eyes'][sd]; cc = np.array(e['c'], f32); d = np.array(e['d'], f32); up = np.array(e['up'], f32); sdv = np.array(e['side'], f32)
            thc = math.radians(82); fw = norm(np.cross(sdv, -up))      # the lid sphere's axis is -up; fw ~ d
            arc = []
            for ph in np.linspace(-1.25, 1.25, 30):
                dirv = math.cos(thc) * (-up) + math.sin(thc) * (math.cos(ph) * d + math.sin(ph) * sdv * sg)
                arc.append(cc + dirv * er * 1.12)
            mv_, mf_, _ = tube(np.array(arc, f32), er * 0.08 * (0.6 + 0.4 * np.sin(np.linspace(0, np.pi, 30))), 8, squash=0.6, up=up)
            P_('tear', 'tear').rigid(mv_, mf_, np.tile(V(0.85, 0.95, 1.0), (len(mv_), 1)), 'lidD_' + sd)
            # the drop's path: from under the outer corner of the open eye down the cheek, held on the skin
            p = cc + norm(-up * 0.8 + sdv * sg * 0.75 + d * 0.35) * er * 1.18; tpth = []
            for i in range(26):
                q = p.copy()
                for _ in range(200):
                    fq = F(q[None])[0]
                    if abs(fq - er * 0.06) < 0.002: break
                    gq = norm(grad(F, q[None])[0]); q = q - gq * (fq - er * 0.06) * 0.8
                tpth.append(q.copy()); gq = norm(grad(F, q[None])[0])
                down = V(0, -1, 0) - gq * (gq[1] * -1); down = norm(down + sdv * sg * 0.15); p = q + down * er * 0.12
            tp_all[sd] = np.array(tpth, f32)
            B.add('tear_' + sd, tp_all[sd][0], tp_all[sd][0] + V(0, -er * 0.2, 0), 'head', deform=True)
            dv_, dq_, dtp = uvsphere(tp_all[sd][0], er * 0.15, 14, 10, axis=(0, -1, 0))
            dv_[:, 1] -= (er * 0.11 * sstep(1.5, 3.14, dtp[:, 0])).astype(f32)    # a pear-shaped drop
            P_('tear', 'tear').rigid(dv_, dq_, np.tile(V(0.85, 0.95, 1.0), (len(dv_), 1)), 'tear_' + sd)
        S['tearPath'] = {k: v_.tolist() for k, v_ in tp_all.items()}

    # ------------------------------------------------ SOCKETS
    hand_up = {}
    for sd in ('L', 'R'):
        f, u, sx, pc = S['handF'][sd]
        B.add('sock_palm_' + sd, pc - u * S['arm']['hand']['palm'][1] * 0.9, pc - u * S['arm']['hand']['palm'][1] * 0.9 - u * 0.3 * hk, 'hand_' + sd, deform=False)
    if S['who'] == 'dan':
        sp0 = np.array([0, 1.6, 0.0], f32)
        for _ in range(200):
            if F(sp0[None])[0] > 0: break
            sp0[1] += 0.01
        B.add('sock_seat', sp0, sp0 + V(0, 0.2, 0), 'spine', deform=False)
    else:
        sp0 = np.array([0, 8.5, -0.5], f32)
        for _ in range(400):
            if F(sp0[None])[0] > 0: break
            sp0 = sp0 + V(0, 0.02, -0.03)
        B.add('sock_seat', sp0, sp0 + V(0, 0.4, 0), 'chest', deform=False)
    B.add('sock_mouth', hp((0, H['mouthY'] - 0.05, 2.5)), hp((0, H['mouthY'] - 0.05, 2.9)), 'head', deform=False)
    B.add('sock_head', hp((0, 0.55, 0.6)), hp((0, 0.9, 0.6)), 'head', deform=False)
    fcn = S.get('flourC', np.array(J['chest'], f32) + V(0, 0, 0.6))
    B.add('sock_chest', fcn, fcn + V(0, 0, 0.3), 'chest', deform=False)
    bl = H['blush']
    meta = dict(who=S['who'], eyes=S['eyes'], s_chest=S['s_chest'], s_head=S['s_head'], head0=list(map(float, J['head0'])), hk=hk,
                blush=[hp((bl[0], bl[1], bl[2])).tolist(), hp((-bl[0], bl[1], bl[2])).tolist(), float(bl[3] * hk)],
                glasses=S.get('glasses'), tearPath=S.get('tearPath'),
                mouthY=float(K['hy0']), h=float(max(v[:, 1].max(), 0)),
                bones={n: [B.b[n]['head'].tolist(), B.b[n]['tail'].tolist()] for n in B.order})
    print('  parts built %.1fs' % (time.time() - t0))
    return B, parts, meta


def membranes(S, B, c):
    """the left wing's membranes: fans between the fingers + the arm-to-body sheet. Returns verts, faces, colours,
    (names, weights, uv0 (vein, 0))"""
    W = S['wing']
    ww = B.b['wingHand_L']['head']; we = B.b['wingUp_L']['tail']; wr = B.b['wingUp_L']['head']
    tips = [B.b['wingF%d_L' % i]['tail'] for i in range(4)]
    V_ = []; F_ = []; COL = []; WL = []; VEIN = []
    nr, na = 26, 16
    bones = ['wingF%d_L' % i for i in range(4)]
    allb = ['wingUp_L', 'wingFore_L', 'wingHand_L'] + bones + ['chest', 'spine', 'pelvis']
    bi = {b: i for i, b in enumerate(allb)}
    def emit(P, Wm, vein):
        o = len(V_) and sum(len(x) for x in V_)
        V_.append(P); WL.append(Wm); VEIN.append(vein)
        return o
    # fans between fingers i, i+1
    for i in range(3):
        A_ = tips[i]; Bt = tips[i + 1]
        P = np.zeros(((nr + 1) * (na + 1), 3), f32); Wm = np.zeros((len(P), len(allb)), f32); vein = np.zeros(len(P), f32)
        for a in range(na + 1):
            ua = a / na
            e = A_ * (1 - ua) + Bt * ua
            e = ww + (e - ww) * (1 - W['scallop'] * math.sin(math.pi * ua))
            for r in range(nr + 1):
                ur = r / nr
                k = a * (nr + 1) + r
                P[k] = ww + (e - ww) * ur
                # billow: a little sag behind the plane
                nrm = norm(np.cross(A_ - ww, Bt - ww))
                P[k] += nrm * (-0.06 * math.sin(math.pi * ua) * math.sin(math.pi * ur) * np.linalg.norm(Bt - A_))
                w2 = 0.5 - 0.5 * math.cos(math.pi * ua)
                hand = max(0.0, 1 - ur / 0.12)
                Wm[k, bi[bones[i]]] = (1 - w2) * (1 - hand); Wm[k, bi[bones[i + 1]]] = w2 * (1 - hand); Wm[k, bi['wingHand_L']] = hand
                vein[k] = max(math.exp(-((ua - 0.5) / 0.035) ** 2) * (1 - ur) ** 0.3, math.exp(-((ua - 0.25) / 0.02) ** 2) * (1 - ur) * 0.6,
                              math.exp(-((ua - 0.75) / 0.02) ** 2) * (1 - ur) * 0.6)
        o = emit(P, Wm, vein)
        for a in range(na):
            for r in range(nr):
                k0 = o + a * (nr + 1) + r; F_.append([k0, k0 + 1, k0 + nr + 2, k0 + nr + 1])
    # the sheet: leading edge wrist -> elbow -> root, trailing edge tip3 -> the body point
    body = np.array(W['body'], f32)
    nu = 30; nv = 18
    P = np.zeros(((nu + 1) * (nv + 1), 3), f32); Wm = np.zeros((len(P), len(allb)), f32); vein = np.zeros(len(P), f32)
    l1 = np.linalg.norm(we - ww); l2 = np.linalg.norm(wr - we)
    for a in range(nu + 1):
        ua = a / nu
        s = ua * (l1 + l2)
        Lp = ww + (we - ww) * (s / l1) if s <= l1 else we + (wr - we) * ((s - l1) / l2)
        Tp = tips[3] * (1 - ua) + body * ua
        mid = (Lp + Tp) * 0.5
        Tp = Lp + (Tp - Lp) * (1 - W['scallop'] * 0.9 * math.sin(math.pi * ua))
        for b in range(nv + 1):
            ub = b / nv; k = a * (nv + 1) + b
            P[k] = Lp * (1 - ub) + Tp * ub
            nrm = norm(np.cross(we - ww, body - ww))
            P[k] += nrm * (-0.05 * math.sin(math.pi * ua) * math.sin(math.pi * ub) * l1)
            # weights: along u: wrist / f3 -> forearm -> upper arm -> body
            wf = max(0, 1 - s / (l1 * 0.6)) * (0.4 + 0.6 * ub)
            wfore = max(0, 1 - abs(s - l1 * 0.5) / (l1 * 0.75)); wup = max(0, 1 - abs(s - (l1 + l2 * 0.5)) / (l2 * 0.9))
            wbody = sstep(0.55, 1.0, ua) * (0.3 + 0.7 * ub) + 0.6 * ub * ua
            tot = wf + wfore + wup + wbody + 1e-6
            Wm[k, bi['wingF3_L']] = wf / tot; Wm[k, bi['wingFore_L']] = wfore / tot; Wm[k, bi['wingUp_L']] = wup / tot
            Wm[k, bi['chest']] = wbody / tot * 0.6; Wm[k, bi['spine']] = wbody / tot * 0.4
            vein[k] = max(math.exp(-((ua - 0.33) / 0.02) ** 2) * (1 - ub) ** 0.5 * 0.7, math.exp(-((ua - 0.66) / 0.02) ** 2) * (1 - ub) ** 0.5 * 0.6)
    o = emit(P, Wm, vein)
    for a in range(nu):
        for b in range(nv):
            k0 = o + a * (nv + 1) + b; F_.append([k0, k0 + 1, k0 + nv + 2, k0 + nv + 1])
    P = np.vstack(V_); Wm = np.vstack(WL); vein = np.concatenate(VEIN)
    # colours: lighter in the middle of each cell, darker along the bones and the veins, a darker trailing edge
    bd = np.min(np.stack([seg_dist(P, ww, tips[i]) for i in range(4)] + [seg_dist(P, ww, we), seg_dist(P, we, wr)], 1), 1)
    scale = np.linalg.norm(tips[1] - ww)
    kb = sstep(0.12 * scale, 0.0, bd)
    col = c['membrane'][None] * (1 - kb[:, None] * 0.55) + c['membrane2'][None] * kb[:, None] * 0.55
    col = col * (1 - vein[:, None] * 0.4) + c['membrane2'][None] * vein[:, None] * 0.4
    col *= (0.93 + 0.1 * fbm(P / S['hk'], 1.2, 3, 7))[:, None]
    names, M = finalize_weights([(b, Wm[:, bi[b]]) for b in allb], len(P))
    uv0 = np.stack([vein, kb], 1).astype(f32)
    return P, F_, col, (names, M, uv0)


# =====================================================================================================================
# BLENDER
# =====================================================================================================================
def to_blender(p):
    p = np.asarray(p, f32)
    return np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1) if p.ndim > 1 else np.array([p[0], -p[2], p[1]], f32)


def export(B, parts, meta, out):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scn = bpy.context.scene
    arm_d = bpy.data.armatures.new('Rig'); arm = bpy.data.objects.new('Rig', arm_d); scn.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
    for n in B.order:
        b = B.b[n]; eb = arm_d.edit_bones.new(n)
        eb.head = to_blender(b['head']).tolist(); eb.tail = to_blender(b['tail']).tolist()
        if np.linalg.norm(b['tail'] - b['head']) < 1e-4: eb.tail = (to_blender(b['head']) + np.array([0, 0, 0.05])).tolist()
        eb.use_deform = b['deform']
    for n in B.order:
        if B.b[n]['parent']: arm_d.edit_bones[n].parent = arm_d.edit_bones[B.b[n]['parent']]
    bpy.ops.object.mode_set(mode='OBJECT')
    mats = {}
    for name, pt in parts.items():
        v = np.vstack(pt.v); col = np.vstack(pt.col)
        me = bpy.data.meshes.new(name)
        me.from_pydata(to_blender(v).tolist(), [], pt.f)
        me.update()
        for poly in me.polygons: poly.use_smooth = True
        # colour (point domain, linear float)
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        lin = srgb2lin(np.clip(col, 0, 1)); rgba = np.concatenate([lin, np.ones((len(lin), 1), f32)], 1)
        ca.data.foreach_set('color', rgba.ravel())
        me.color_attributes.active_color = ca
        # uv maps from per-vertex values
        li = np.zeros(len(me.loops), np.int64); me.loops.foreach_get('vertex_index', li)
        for k in range(4):
            uvv = np.vstack(pt.uv[k]); ul = me.uv_layers.new(name='UV%d' % k)
            ul.data.foreach_set('uv', uvv[li].ravel())
        ob = bpy.data.objects.new(name, me); scn.collection.objects.link(ob)
        if pt.mat not in mats:
            m = bpy.data.materials.new(pt.mat); mats[pt.mat] = m
        ob.data.materials.append(mats[pt.mat])
        # skin weights
        o = 0
        for (names, M), vv in zip(pt.W, pt.v):
            for j, bn in enumerate(names):
                vg = ob.vertex_groups.get(bn) or ob.vertex_groups.new(name=bn)
                w = M[:, j]; nz = np.nonzero(w > 0)[0]
                # group equal weights for speed
                if np.all(w[nz] == 1.0): vg.add((nz + o).tolist(), 1.0, 'REPLACE')
                else:
                    for i in nz: vg.add([int(i + o)], float(w[i]), 'REPLACE')
            o += len(vv)
        ob.parent = arm
        md = ob.modifiers.new('Armature', 'ARMATURE'); md.object = arm
    arm['meta'] = json.dumps(meta)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_skins=True, export_def_bones=False,
                              export_all_influences=False, export_influence_nb=4, export_animations=False, export_apply=False,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_texcoords=True, export_normals=True,
                              export_extras=True, export_materials='EXPORT')
    print('  ->', out, '%.1f MB' % (os.path.getsize(out) / 1e6))


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    who = [a for a in args if a in ('dad', 'dan')] or ['dad', 'dan']
    for w in who:
        print('==', w); S = spec_dad() if w == 'dad' else spec_dan()
        B, parts, meta = build(S)
        out = os.path.join(ROOT, 'assets', 'proto_detailed_%s.glb' % w)
        export(B, parts, meta, out)
        with open(os.path.join(ROOT, 'assets', 'proto_detailed_%s.json' % w), 'w') as fh: json.dump(meta, fh, indent=1)
