#!/usr/bin/env python3
"""向きの確かめ：キーボードでページの高さがちぢむ端末（iPhone のブラウザなど）でも、「縦にしてね」の札が出ない・字が打てる
ふり：指でさわれる端末（has_touch）・道具が字の欄を2つページに足す（ゲームに字の欄がなくても確かめられる）・欄に入ってから高さだけを下げる
見る所：欄に入った間／欄から欄へ移ったあと／欄から出てもキーボードが残っている間／ひっこんだあと／欄が消えたあと
札がいるとき（スマホを本当に横にした＝幅が変わる・パソコンの窓を低くした）は、今までどおり出る
使い方:  python3 tools/muki.py        （本物の iPhone のキーボードは、ここではためせない）
"""
import asyncio, sys
from playwright.async_api import async_playwright
from shot import serve, launch

SEE = """() => { const r = document.getElementById('rotate'), c = document.documentElement.classList;
  return [!!r && !r.hidden, c.contains('is-portrait'), getComputedStyle(document.documentElement).getPropertyValue('--vh').trim()]; }"""
ADD = """() => { ['muki-a', 'muki-b'].forEach((id, i) => { const e = document.createElement('input'); e.id = id; e.type = 'text';
  e.style.cssText = `position:fixed;left:8px;top:${8 + i * 40}px;width:140px;height:32px;z-index:99;font-size:16px`; document.body.appendChild(e); }); }"""
# 大きさ（幅・高さ）と、キーボードが出ている間の高さ。はじめの2つは高さが幅より小さくなる・3つめは大きいまま
SIZES = [(390, 664, 330), (375, 548, 300), (393, 750, 420)]


async def run(p):
    srv = serve(); port = srv.server_address[1]; bad = []
    b = await launch(p, False)
    url = f'http://127.0.0.1:{port}/index.html?seed=7'

    async def page(w, h, touch=True):
        cx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=touch)
        pg = await cx.new_page()
        await pg.goto(url)
        await pg.wait_for_function('window.__hina && window.__hina.ready', timeout=10000)
        await pg.wait_for_timeout(350)
        return cx, pg

    async def size(pg, w, h, wait=300):
        await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(wait)

    # ゲームの向き：横の大きさで札が出れば縦のゲーム・縦の大きさで出れば横のゲーム・どちらでも出なければ両方
    cx, pg = await page(844, 390, False); land = (await pg.evaluate(SEE))[0]; await cx.close()
    cx, pg = await page(390, 844, False); port_card = (await pg.evaluate(SEE))[0]; await cx.close()
    kind = 'portrait' if land else 'landscape' if port_card else 'both'
    if kind == 'landscape':   # 横のゲームは、キーボードで高さがちぢんでも横のまま（見る所がない）
        await b.close(); srv.shutdown()
        return bad, kind

    async def see(pg, tag, card=False, tall=True, vh=None):
        on, portrait, now = await pg.evaluate(SEE)
        if kind == 'portrait' and on != card: bad.append(f'{tag}：「縦にしてね」の札が{"出ている" if on else "出ていない"}')
        if portrait != tall: bad.append(f'{tag}：{"横" if tall else "縦"}の画面あつかいになった')
        if vh is not None and now != f'{vh}px': bad.append(f'{tag}：画面の高さが {now}（{vh}px のはず）')

    async def one(w, h, kb, tag):
        cx, pg = await page(w, h)
        if not await pg.evaluate('navigator.maxTouchPoints > 0'): bad.append(f'{tag}：指でさわれる端末のふりになっていない')
        await pg.evaluate(ADD)
        # 1) 欄に入る → キーボードで高さだけがちぢむ：札は出ない・高さは止めたまま・字が入る
        await pg.focus('#muki-a'); await size(pg, w, kb, 700)
        await see(pg, f'{tag} 欄に入った間', vh=h)
        await pg.keyboard.type('ab')
        if await pg.input_value('#muki-a') != 'ab': bad.append(f'{tag} 欄に入った間：字が入らない')
        # 2) 欄から欄へ移っただけ（0.5秒よりあとでも）：止めたまま・次が打てる
        await pg.focus('#muki-b'); await pg.wait_for_timeout(900)
        await see(pg, f'{tag} 欄から欄へ移ったあと', vh=h)
        await pg.keyboard.type('cd')
        if await pg.input_value('#muki-b') != 'cd': bad.append(f'{tag} 欄から欄へ移ったあと：字が入らない')
        # 3) 欄から出たあとも、キーボードがしばらく残る端末（高さはちぢんだまま）：縦のまま
        await pg.evaluate("document.getElementById('muki-b').blur()"); await pg.wait_for_timeout(800)
        await see(pg, f'{tag} 欄から出たあと（キーボードが残っている）', vh=kb)
        # 4) キーボードがひっこむ：高さがもとにもどる（止めたままになっていない）
        await size(pg, w, h)
        await see(pg, f'{tag} キーボードがひっこんだあと', vh=h)
        # 5) 欄が、出た知らせなしで消えた：止めたままにならない
        await pg.focus('#muki-a'); await size(pg, w, kb, 700)
        await pg.evaluate("document.getElementById('muki-a').remove()"); await pg.wait_for_timeout(700)
        await size(pg, w, h)
        await see(pg, f'{tag} 欄が消えたあと', vh=h)
        await cx.close()

    for w, h, kb in SIZES:
        tag = f'{w}x{h}→{kb}'
        try: await one(w, h, kb, tag)
        except Exception as e: bad.append(f'{tag}：とちゅうで止まった（{str(e).splitlines()[0][:90]}）')

    # 6) 本当に横にした（幅が変わる）ときは、今までどおり。縦にもどすともどる。欄に入っている間に回しても同じ
    cx, pg = await page(390, 844); await pg.evaluate(ADD)
    for field in [False, True]:
        t = '欄に入ったまま回す' if field else '回す'
        if field: await pg.focus('#muki-a')
        await size(pg, 844, 390); await see(pg, f'{t}：横', card=True, tall=False, vh=390)
        await size(pg, 390, 844); await see(pg, f'{t}：縦にもどした', vh=844)
    await cx.close()

    # 7) 指でさわらない端末（パソコン）は今までどおり：窓の高さだけを幅より小さくすると、横あつかい
    cx, pg = await page(500, 800, False)
    await size(pg, 500, 400); await see(pg, 'パソコンの窓を低くした', card=True, tall=False, vh=400)
    await cx.close()

    await b.close(); srv.shutdown()
    return bad, kind


async def main():
    async with async_playwright() as p:
        bad, kind = await run(p)
    if kind == 'landscape': print('OK 向き（横のゲーム：キーボードで向きは変わらない）')
    else: print('\n'.join(bad) if bad else f'OK 向き（キーボードで高さがちぢむ端末のふり・{len(SIZES)}つの大きさ）')
    sys.exit(1 if bad else 0)

asyncio.run(main())
