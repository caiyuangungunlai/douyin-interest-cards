import { View, Text, Canvas } from '@tarojs/components'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CustomNavSpace } from '@/components/custom-nav-space'
import { useCanvas2D } from '@/lib/canvas-game'
import {
  ACUPOINTS,
  ZIWU,
  ALL_MERIDIANS,
  shuffle,
  type Acupoint,
  type BodySide,
  type ZiWuQuestion,
} from '@/game/data'
import { drawBody, distanceToPoint, directionHint, type TapMark } from '@/game/draw'

const LOGICAL_W = 360
const LOGICAL_H = 740
const QUESTIONS_PER_LEVEL = 8
const TIME_LIMIT = 75

type Screen = 'menu' | 'playing' | 'done'
type Level = 1 | 2 | 3

interface ResultItem {
  title: string
  ok: boolean
  score: number
  detail: string
}

const LEVELS: Array<{ level: Level; name: string; desc: string }> = [
  { level: 1, name: '第一关 · 任督二脉', desc: '百会、关元、命门…人体中线的要穴' },
  { level: 2, name: '第二关 · 十二经络', desc: '合谷、足三里、三阴交…常用穴大挑战' },
  { level: 3, name: '第三关 · 子午流注', desc: '按时辰选当令经络，古人的作息智慧' },
]

export default function Index() {
  const { ctxRef, canvasRectRef, canvasReady, canvasInitFailed, initCanvas } = useCanvas2D({
    canvasId: 'body-canvas',
    logicalWidth: LOGICAL_W,
    logicalHeight: LOGICAL_H,
  })

  const [screen, setScreen] = useState<Screen>('menu')
  const [level, setLevel] = useState<Level>(1)
  const [pointQuestions, setPointQuestions] = useState<Acupoint[]>([])
  const [ziwuQuestions, setZiwuQuestions] = useState<ZiWuQuestion[]>([])
  const [options, setOptions] = useState<string[]>([])
  const [idx, setIdx] = useState(0)
  const [side, setSide] = useState<BodySide>('front')
  const [score, setScore] = useState(0)
  const [hearts, setHearts] = useState(3)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [attemptsLeft, setAttemptsLeft] = useState(3)
  const [taps, setTaps] = useState<TapMark[]>([])
  const [reveal, setReveal] = useState<Acupoint | null>(null)
  const [hintPoint, setHintPoint] = useState<Acupoint | null>(null)
  const [highlightMeridian, setHighlightMeridian] = useState<string | null>(null)
  const [feedback, setFeedback] = useState('')
  const [showCard, setShowCard] = useState(false)
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT)
  const [results, setResults] = useState<ResultItem[]>([])
  const [pulse, setPulse] = useState(0)
  const stateRef = useRef({ screen, showCard, timeLeft })
  const lastTapRef = useRef(0)
  stateRef.current = { screen, showCard, timeLeft }

  const currentPoint = level !== 3 ? pointQuestions[idx] : undefined
  const currentZiwu = level === 3 ? ziwuQuestions[idx] : undefined
  const totalQuestions = level === 3 ? ziwuQuestions.length : pointQuestions.length

  const redraw = useCallback(() => {
    const ctx = ctxRef.current
    if (!ctx) return
    drawBody(ctx, LOGICAL_W, LOGICAL_H, {
      side,
      reveal,
      taps,
      hint: hintPoint,
      highlightMeridian,
      pulse,
    })
  }, [ctxRef, side, reveal, taps, hintPoint, highlightMeridian, pulse])

  useEffect(() => {
    if (canvasReady) redraw()
  }, [canvasReady, redraw])

  // 切换界面时 Canvas 节点重挂，重新初始化并刷新坐标缓存
  useEffect(() => {
    const t = setTimeout(() => initCanvas(), 60)
    const t2 = setTimeout(() => redraw(), 350)
    const t3 = setTimeout(() => redraw(), 900)
    return () => {
      clearTimeout(t)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [screen, initCanvas, redraw])

  useEffect(() => {
    if (!reveal && !highlightMeridian) return
    const t = setInterval(() => setPulse((p) => (p + 0.08) % 1), 60)
    return () => clearInterval(t)
  }, [reveal, highlightMeridian])

  const nextQuestion = useCallback(() => {
    setShowCard(false)
    setReveal(null)
    setHintPoint(null)
    setHighlightMeridian(null)
    setTaps([])
    setAttemptsLeft(3)
    setFeedback('')
    if (idx + 1 >= totalQuestions || hearts <= 0) {
      setScreen('done')
      return
    }
    const nextIdx = idx + 1
    setIdx(nextIdx)
    if (level === 3) {
      const q = ziwuQuestions[nextIdx]
      setOptions(shuffle([q.meridian, ...shuffle(ALL_MERIDIANS.filter((m) => m !== q.meridian)).slice(0, 3)]))
    }
  }, [idx, totalQuestions, hearts, level, ziwuQuestions])

  const startLevel = useCallback((lv: Level) => {
    setLevel(lv)
    setIdx(0)
    setScore(0)
    setHearts(3)
    setCombo(0)
    setMaxCombo(0)
    setAttemptsLeft(3)
    setTaps([])
    setReveal(null)
    setHintPoint(null)
    setHighlightMeridian(null)
    setFeedback('')
    setShowCard(false)
    setResults([])
    setTimeLeft(TIME_LIMIT)
    setSide('front')
    if (lv === 3) {
      const qs = shuffle(ZIWU).slice(0, QUESTIONS_PER_LEVEL)
      setZiwuQuestions(qs)
      setOptions(shuffle([qs[0].meridian, ...shuffle(ALL_MERIDIANS.filter((m) => m !== qs[0].meridian)).slice(0, 3)]))
    } else {
      setPointQuestions(shuffle(ACUPOINTS.filter((p) => p.level === lv)).slice(0, QUESTIONS_PER_LEVEL))
    }
    setScreen('playing')
  }, [])

  useEffect(() => {
    if (screen !== 'playing') return
    const t = setInterval(() => {
      const s = stateRef.current
      if (s.screen !== 'playing' || s.showCard) return
      setTimeLeft((v) => {
        if (v <= 1) {
          clearInterval(t)
          setScreen('done')
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [screen])

  const settlePoint = useCallback((p: Acupoint, ok: boolean, gained: number) => {
    setReveal(p)
    setSide(p.side)
    setShowCard(true)
    setResults((r) => [
      ...r,
      { title: p.name, ok, score: gained, detail: `${p.meridian} · ${p.mnemonic}` },
    ])
  }, [])

  const handleCanvasTap = useCallback(
    (e: any) => {
      if (screen !== 'playing' || level === 3 || showCard || !currentPoint) return
      const touch = e.changedTouches?.[0] || e.touches?.[0]
      // 坐标候选（真机与沙箱字段语义不一致，逐个尝试，选落在画布内的）：
      // pageX/detail/clientX 为页面坐标需减矩形原点；touch.x/y 为 Canvas 内局部坐标不减。
      // 旧版只认 clientX/detail，真机触摸常两者皆无导致点选无响应。
      const candidates: Array<{ x: number; y: number; offset: boolean }> = []
      if (typeof touch?.pageX === 'number' && typeof touch?.pageY === 'number') {
        candidates.push({ x: touch.pageX, y: touch.pageY, offset: true })
      }
      if (typeof e.detail?.x === 'number' && typeof e.detail?.y === 'number') {
        candidates.push({ x: e.detail.x, y: e.detail.y, offset: true })
      }
      if (typeof touch?.clientX === 'number' && typeof touch?.clientY === 'number') {
        candidates.push({ x: touch.clientX, y: touch.clientY, offset: true })
      }
      if (typeof touch?.x === 'number' && typeof touch?.y === 'number') {
        candidates.push({ x: touch.x, y: touch.y, offset: false })
      }
      if (!candidates.length) return
      const now = Date.now()
      if (now - lastTapRef.current < 500) return
      lastTapRef.current = now
      const rect = canvasRectRef.current
      if (!rect.width || !rect.height) return
      let tapX = 0
      let tapY = 0
      let picked = false
      for (const c of candidates) {
        const localX = c.offset ? c.x - rect.left : c.x
        const localY = c.offset ? c.y - rect.top : c.y
        if (localX >= -rect.width * 0.2 && localX <= rect.width * 1.2 && localY >= -rect.height * 0.1 && localY <= rect.height * 1.1) {
          tapX = (localX / rect.width) * 100
          tapY = (localY / rect.height) * 100
          picked = true
          break
        }
      }
      if (!picked) {
        const c = candidates[0]
        tapX = (((c.offset ? c.x - rect.left : c.x) / rect.width) * 100)
        tapY = (((c.offset ? c.y - rect.top : c.y) / rect.height) * 100)
      }
      if (side !== currentPoint.side) {
        setFeedback(currentPoint.side === 'back' ? '这个穴在背面，先点「翻面」看看' : '这个穴在正面，先点「翻面」看看')
        return
      }
      const dist = distanceToPoint(tapX, tapY, currentPoint)
      if (dist <= 12.5) {
        const base = dist <= 4 ? 100 : dist <= 7.5 ? 80 : 50
        const gained = base + Math.min(combo * 10, 50)
        setScore((s) => s + gained)
        setCombo((c) => {
          const nc = c + 1
          setMaxCombo((m) => Math.max(m, nc))
          return nc
        })
        setTaps((t) => [...t, { x: tapX, y: tapY, ok: true }])
        setFeedback(dist <= 4 ? `正中穴位！+${gained} 分` : `找到了！+${gained} 分`)
        settlePoint(currentPoint, true, gained)
      } else {
        const left = attemptsLeft - 1
        setAttemptsLeft(left)
        setTaps((t) => [...t, { x: tapX, y: tapY, ok: false }])
        if (left <= 0) {
          setCombo(0)
          setHearts((h) => h - 1)
          setFeedback('三次没找到，金针为你揭晓位置')
          settlePoint(currentPoint, false, 0)
        } else {
          setFeedback(`不对哦，${directionHint(tapX, tapY, currentPoint)}（还剩 ${left} 次机会）`)
        }
      }
    },
    [screen, level, showCard, currentPoint, side, combo, attemptsLeft, canvasRectRef, settlePoint],
  )

  const handleOption = useCallback(
    (opt: string) => {
      if (screen !== 'playing' || level !== 3 || showCard || !currentZiwu) return
      const ok = opt === currentZiwu.meridian
      const gained = ok ? 100 + Math.min(combo * 10, 50) : 0
      if (ok) {
        setScore((s) => s + gained)
        setCombo((c) => {
          const nc = c + 1
          setMaxCombo((m) => Math.max(m, nc))
          return nc
        })
        setFeedback(`答对了！+${gained} 分`)
      } else {
        setCombo(0)
        setHearts((h) => h - 1)
        setFeedback(`不对，${currentZiwu.shichen}当令的是${currentZiwu.meridian}`)
      }
      const pts = ACUPOINTS.filter((p) => p.meridian === currentZiwu.meridian)
      const backCount = pts.filter((p) => p.side === 'back').length
      setSide(backCount > pts.length / 2 ? 'back' : 'front')
      setHighlightMeridian(currentZiwu.meridian)
      setShowCard(true)
      setResults((r) => [
        ...r,
        { title: `${currentZiwu.shichen} · ${currentZiwu.meridian}`, ok, score: gained, detail: currentZiwu.note },
      ])
    },
    [screen, level, showCard, currentZiwu, combo],
  )

  const stars = useMemo(() => {
    const correct = results.filter((r) => r.ok).length
    if (correct >= 7) return 3
    if (correct >= 5) return 2
    if (correct >= 3) return 1
    return 0
  }, [results])

  const bgStyle = {
    background: 'linear-gradient(180deg,#050b1e 0%,#0a1633 55%,#0d1d42 100%)',
    minHeight: '100vh',
  }

  return (
    <View className="flex flex-col px-5 pb-6" style={bgStyle}>
      <CustomNavSpace />
      <View className="flex flex-col items-center pt-2">
        <Text className="text-2xl font-bold tracking-widest" style={{ color: '#ffd97a' }}>
          针灸大成 · 寻穴大挑战
        </Text>
        <Text className="mt-1 text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>
          在发光经络图上找到穴位，学古人的身体智慧
        </Text>
      </View>

      {screen !== 'menu' && (
        <View className="mt-3 flex flex-col">
          <View className="flex flex-row items-center justify-between px-1">
            <Text className="text-base font-semibold" style={{ color: '#ffd97a' }}>得分 {score}</Text>
            <Text className="text-base" style={{ color: '#fe2c55' }}>
              {'♥'.repeat(Math.max(hearts, 0))}{'♡'.repeat(Math.max(3 - hearts, 0))}
            </Text>
            <Text className="text-base font-semibold" style={{ color: timeLeft <= 10 ? '#fe2c55' : '#ffffff' }}>
              {timeLeft} 秒
            </Text>
            <Text className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
              {Math.min(idx + 1, totalQuestions)}/{totalQuestions} 题
            </Text>
          </View>
          {combo >= 2 && (
            <Text className="mt-1 text-center text-sm font-semibold" style={{ color: '#f2c14e' }}>
              连对 ×{combo}，加成中
            </Text>
          )}
        </View>
      )}

      <View className="relative mt-2 flex items-center justify-center">
        <Canvas
          id="body-canvas"
          type="2d"
          style={screen === 'menu' ? { width: '20vh', height: '41vh' } : { width: '27vh', height: '55.5vh' }}
          onTouchStart={handleCanvasTap}
          onTouchEnd={handleCanvasTap}
          onClick={handleCanvasTap}
        />
        {screen === 'playing' && (
          <View className="absolute right-0 top-2 flex flex-col gap-2">
              <View
                className="rounded-full px-3 py-2"
                style={{ background: 'rgba(242,193,78,0.16)', border: '1px solid rgba(242,193,78,0.5)' }}
                onClick={() => setSide((s) => (s === 'front' ? 'back' : 'front'))}
              >
                <Text className="text-sm" style={{ color: '#ffd97a' }}>翻面</Text>
              </View>
              {level !== 3 && !showCard && (
                <View
                  className="rounded-full px-3 py-2"
                  style={{ background: 'rgba(120,200,255,0.14)', border: '1px solid rgba(120,200,255,0.5)' }}
                  onClick={() => currentPoint && setHintPoint(currentPoint)}
                >
                  <Text className="text-sm" style={{ color: '#a8dcff' }}>提示</Text>
                </View>
              )}
          </View>
        )}
        <Text className="absolute left-0 top-2 text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>
          {side === 'front' ? '正面' : '背面'}
        </Text>
      </View>

      {screen === 'menu' && (
        <View className="mt-4 flex flex-col">
          {canvasInitFailed === true && (
            <Text className="mt-2 text-center text-sm" style={{ color: '#fe2c55' }} onClick={() => initCanvas()}>
              人体图加载失败，点这里重试
            </Text>
          )}
          <View className="mt-4 flex flex-col gap-3">
            {LEVELS.map((l) => (
              <View
                key={l.level}
                className="flex flex-col rounded-2xl px-5 py-4"
                style={{ background: 'rgba(242,193,78,0.10)', border: '1px solid rgba(242,193,78,0.45)' }}
                onClick={() => startLevel(l.level)}
              >
                <Text className="text-lg font-semibold" style={{ color: '#ffd97a' }}>{l.name}</Text>
                <Text className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>{l.desc}</Text>
                <Text className="mt-1 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>8 题 · 75 秒 · 每题 3 次机会</Text>
              </View>
            ))}
          </View>
          <Text className="mt-5 text-center text-xs leading-5" style={{ color: 'rgba(255,255,255,0.45)' }}>
            传统文化学习科普，不构成医疗建议，请勿自行针刺
          </Text>
        </View>
      )}

      {screen !== 'menu' && (
        <View className="mt-1 flex flex-col">


          {screen === 'playing' && level !== 3 && currentPoint !== undefined && (
            <View className="mt-1 flex flex-col items-center">
              <Text className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                请找到穴位（{currentPoint.side === 'front' ? '正面' : '背面'} · {currentPoint.meridian}）
              </Text>
              <Text className="text-3xl font-bold tracking-widest" style={{ color: '#ffd97a' }}>
                {currentPoint.name}
              </Text>
              {hintPoint !== null && (
                <Text className="mt-1 text-center text-sm" style={{ color: '#a8dcff' }}>
                  定位口诀：{currentPoint.mnemonic}
                </Text>
              )}
              {!!feedback && <Text className="mt-1 text-center text-sm" style={{ color: '#ffffff' }}>{feedback}</Text>}
            </View>
          )}

          {screen === 'playing' && level === 3 && currentZiwu !== undefined && (
            <View className="mt-1 flex flex-col items-center">
              <Text className="text-2xl font-bold tracking-widest" style={{ color: '#ffd97a' }}>
                {currentZiwu.shichen}（{currentZiwu.timeRange}）
              </Text>
              <Text className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>此时哪条经络当令？</Text>
              <View className="mt-3 flex w-full flex-row flex-wrap justify-between">
                {options.map((opt) => (
                  <View
                    key={opt}
                    className="mb-3 flex items-center justify-center rounded-2xl px-2 py-3"
                    style={{
                      width: '48%',
                      background: showCard && opt === currentZiwu.meridian ? 'rgba(19,193,90,0.25)' : 'rgba(242,193,78,0.10)',
                      border: `1px solid ${showCard && opt === currentZiwu.meridian ? 'rgba(19,193,90,0.8)' : 'rgba(242,193,78,0.45)'}`,
                    }}
                    onClick={() => handleOption(opt)}
                  >
                    <Text className="text-base font-semibold" style={{ color: '#ffffff' }}>{opt}</Text>
                  </View>
                ))}
              </View>
              {!!feedback && <Text className="text-center text-sm" style={{ color: '#ffffff' }}>{feedback}</Text>}
            </View>
          )}

          {screen === 'playing' && showCard === true && (
            <View
              className="mt-3 flex flex-col rounded-2xl px-5 py-4"
              style={{ background: 'rgba(10,22,51,0.92)', border: '1px solid rgba(242,193,78,0.55)' }}
            >
              {level !== 3 && currentPoint ? (
                <>
                  <Text className="text-xl font-bold" style={{ color: '#ffd97a' }}>
                    {currentPoint.name} · {currentPoint.meridian}
                  </Text>
                  <Text className="mt-2 text-sm leading-6" style={{ color: 'rgba(255,255,255,0.85)' }}>
                    定位：{currentPoint.mnemonic}
                  </Text>
                  <Text className="mt-1 text-sm leading-6" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    名字来历：{currentPoint.origin}
                  </Text>
                </>
              ) : currentZiwu ? (
                <>
                  <Text className="text-xl font-bold" style={{ color: '#ffd97a' }}>
                    {currentZiwu.shichen} · {currentZiwu.meridian}
                  </Text>
                  <Text className="mt-2 text-sm leading-6" style={{ color: 'rgba(255,255,255,0.85)' }}>
                    {currentZiwu.note}。图中发光的点是这条经络的常用穴。
                  </Text>
                </>
              ) : null}
              <View
                className="mt-4 flex items-center justify-center rounded-full py-3"
                style={{ background: '#f2c14e' }}
                onClick={nextQuestion}
              >
                <Text className="text-base font-bold" style={{ color: '#231a04' }}>
                  {idx + 1 >= totalQuestions || hearts <= 0 ? '看结算' : '下一题'}
                </Text>
              </View>
            </View>
          )}

          {screen === 'done' && (
            <View
              className="mt-3 flex flex-col rounded-2xl px-5 py-5"
              style={{ background: 'rgba(10,22,51,0.94)', border: '1px solid rgba(242,193,78,0.55)' }}
            >
              <Text className="text-center text-3xl" style={{ color: '#ffd97a' }}>
                {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
              </Text>
              <Text className="mt-2 text-center text-xl font-bold" style={{ color: '#ffffff' }}>本关得分 {score}</Text>
              <Text className="mt-1 text-center text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                答对 {results.filter((r) => r.ok).length}/{results.length} 题 · 最高连对 ×{maxCombo}
                {timeLeft <= 0 ? ' · 时间到' : hearts <= 0 ? ' · 爱心用完' : ''}
              </Text>
              <View className="mt-4 flex flex-col">
                {results.map((r, i) => (
                  <View key={i} className="flex flex-row items-start justify-between py-1">
                    <Text className="flex-1 text-sm" style={{ color: r.ok ? '#ffffff' : 'rgba(255,255,255,0.55)' }}>
                      {r.ok ? '✓' : '✗'} {r.title}
                    </Text>
                    <Text className="text-sm" style={{ color: '#ffd97a' }}>{r.score > 0 ? `+${r.score}` : '0'}</Text>
                  </View>
                ))}
              </View>
              <View className="mt-4 flex flex-row justify-between">
                <View
                  className="flex flex-1 items-center justify-center rounded-full py-3"
                  style={{ background: 'rgba(242,193,78,0.16)', border: '1px solid rgba(242,193,78,0.5)', marginRight: 10 }}
                  onClick={() => setScreen('menu')}
                >
                  <Text className="text-base font-semibold" style={{ color: '#ffd97a' }}>选关</Text>
                </View>
                <View
                  className="flex flex-1 items-center justify-center rounded-full py-3"
                  style={{ background: '#f2c14e', marginRight: level < 3 ? 10 : 0 }}
                  onClick={() => startLevel(level)}
                >
                  <Text className="text-base font-bold" style={{ color: '#231a04' }}>再来一局</Text>
                </View>
                {level < 3 && (
                  <View
                    className="flex flex-1 items-center justify-center rounded-full py-3"
                    style={{ background: 'rgba(19,193,90,0.85)' }}
                    onClick={() => startLevel((level + 1) as Level)}
                  >
                    <Text className="text-base font-bold" style={{ color: '#ffffff' }}>下一关</Text>
                  </View>
                )}
              </View>
              <Text className="mt-4 text-center text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
                传统文化学习科普，不构成医疗建议，请勿自行针刺
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  )
}
