# 2.03.2a — spoločný humanoidný rig (28.12.2026)

**Technický checkpoint, nie schválený model hrdinu.** Žiadne nové produkčné grafické assety ani animácie, zmeny enginu alebo publikácia. Blender 4.3.2, Three.js r180, bez platenej služby alebo externého modelu.

## Kontrakt pre modely

- Metre, origin na podlahe, Blender Z-up, -Y vpred; GLB/Three.js Y-up, +Z vpred. Anatomická ľavá strana +X. Rest A-pose, mierne ohnuté končatiny. Názvy s podčiarkovníkom `_L/_R` (bodku GLTFLoader sanitizuje, preto ju nepoužívať).
- 26 kostí: root (bez váh), pelvis, spine, chest, neck, head; na oboch stranách clavicle, upper_arm, forearm, hand, fingers, thumb, thigh, shin, foot, toe. Prsty zatiaľ skupinovo + samostatný palec; detailnejší hand rig iba ak bude pre schválené animácie potrebný. Hierarchia a orientácia sú definované v `bone_spec()` a `make_rig()`.
- `attach_skin()` pre vlastnú mesh geometriu v identitných world transformáciách; kontrola 1–4 kladných normalizovaných váh na vertex. Neutrálny testovací skin má delené testovacie objemy a prechody váh v kĺboch. Nie je to produkčná topológia, tvár, outfit ani schválená póza.
- `standard` (1,78 m) a `compact` (1,6198 m; šírka ×1,10) sú výhradne QA profily. Nevymedzujú výšky či proporcie konkrétnych hrdinov. Finálne profily odvodiť zo schválených model sheets. Jedna flat-shaded PBR material fixture, 1 primitive; žiadne textúry ani LOD zatiaľ.
- `retargetHumanoidRotations()` prenáša lokálne quaternion odchýlky od rest medzi rovnakou hierarchiou/roll konvenciou, bez kopírovania translácií a scale. Nie je univerzálny retarget cudzích rigov ani IK/foot-lock. Odmieta nekompatibilné mená/hierarchiu. Postavy v zdroji i cieli musia byť v rest pose.

## Reprodukcia

Z `v2/` pri dostupnom Blenderi a nainštalovaných Node závislostiach:
```sh
blender -b --factory-startup --python-exit-code 1 --python tools/build-humanoid-rig.py -- /tmp/humanoid.glb standard
node tests/humanoid-rig-node.mjs
node tests/pipeline-node.mjs
npm test
npm run build
```
Test vytvára obidva GLB v dočasnom adresári, overí export/reimport v Blenderi, používa natívny GLTFLoader a AnimationMixer a odstráni dočasné dáta. GLB sa nevkladá do produkčného buildu. Nastav BLENDER_EXECUTABLE, ak nie je na PATH.

## Skutočne namerané výsledky

| Fixture | GLB bytes | Geom. vertices | Tris | GLB vertices | Blended | Výška |
|---|---:|---:|---:|---:|---:|---:|
| standard | 163 836 | 544 | 1 044 | 2 387 | 844 | 1,7800 m |
| compact | 163 344 | 544 | 1 044 | 2 371 | 846 | 1,6198 m |

- Export/reimport 26 kostí, hierarchie, skin modifier a oba samostatné technické klipy PASS pre oba profily. 25 kostí s váhami, zhodná ľavá/pravá geometria kĺbov, normalizácia váh, pivot, forward, metre, PBR a trvanie klipov PASS. Draco explicitne vypnuté.
- QAReach (1 s): maximálny posun skinu 0,5687 / 0,5511 m; QALegFlex (1,2 s): 0,2234 / 0,2079 m (standard / compact). Opačná oporná noha a root zostávajú stabilné; nezávislé klony, návrat do rest chyba <0,000001 m.
- Prenos QAReach standard → compact: 26 quaternion trackov, skutočný posun skinu 0,5589 m, zachovanie lokálnych dĺžok cieľových kostí, rest chyba <0,000001 m a odmietnutie nekompatibilného rigu. Klipy sú QA testy, nie herné animácie; anatomická vizuálna kvalita, kolízie geometrie, IK, prsty, foot lock a čistá deformácia oblečenia ešte vyžadujú konkrétny model a schválenie.
- Predchádzajúci dvojkostrový probe PASS, 92/92 game unit PASS, Vite build PASS. Browser WebGL 2.03.1b zostáva zablokovaný podľa PIPELINE_BASELINE.md; žiadne výsledky vykresľovania ani fyzického mobilu v tomto podbloku. Nižšie rozpočty fixture nie sú benchmark hotového hrdinu.
- Backup pred zásahom: 71/71 lokálnych v2 blobov zhodných s Git parentom 1886f4c90b7f45584195b70a1e95fed498e78856; `Office_Nightmares_v2_before_2.03.2a.tar.gz` SHA256 363d230efee13e2a75650348a474721ac391282fdf17f1a5e107459a9364e860, docs JSON SHA256 e2091201858fa38006594fcf6d781695653b2030901ca35fa21fb6c2733ee0d5.

## Ďalej

2.03.2b / Chronos WIP: použiť súkromný schválený sheet `hero.chronos-R1.png` (register), pripraviť skutočnú autorskú polygonálnu mesh, civilnú košeľu, nohavice, okuliare, bradu, plné vlasy a drobný červený matematický fokus; vytvoriť reálny Blender 3D náhľad z viacerých uhlov na schválenie. Neprezentovať technickú figurínu alebo ďalší 2D koncept ako hotový 3D model. Po schválení až finálne váhy, textúry/LOD, animácie a integrácia po odblokovaní 2.03.1b. Návrh kostry Hydry a ostatné postavy samostatne neskôr.
