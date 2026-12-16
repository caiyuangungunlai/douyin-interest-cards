import { View, Text, Canvas } from '@tarojs/components'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CustomNavSpace } from '@/components/custom-nav-space'
import { useCanvas2D } from '@/lib/canvas-game'
import { makeQuestions, type Question } from '@/game/data'
import { drawWheel } from '@/game/draw'

const LOGICAL = 680
const TIME_LIMIT = 90

type Screen = 'menu' | 'playing' | 'done'

interface ResultItem {
  title: string
  ok: boolean
  score: number
  detail: string
}

const LEVELS = [
  { level: 1, name: '第一关 · 生日判星座', desc: '给你一个生日，猜出星座，日期范围全掌握' },
  { level: 2, name: '第二关 · 四元素与守护星', desc: '火土风水、守护星、黄道顺序与对宫' },
  { level: 3, name: '第三关 · 星盘小知识', desc: '黄道、春分点、岁差……天文冷知识大考验' },
]

export default function Index() {
  const { ctxRef, canvasReady, canvasInitFailed, initCanvas } = useCanvas2D({
    canvasId: 'wheel-canvas',
    logicalWidth: LOGICAL,
    logicalHeight: LOGICAL,
  })

  const [screen, setScreen] = useState<Screen>('menu')
  const [level, setLevel] = useState(1)
  const [questions, setQuestions] = useState<Question[]>([])
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [showCard, setShowCard] = useState(false)
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT)
  const [results, setResults] = useState<ResultItem[]>([])
  const [pulse, setPulse] = useState(0)
  const stateRef = useRef({ screen, showCard })
  stateRef.current = { screen, showCard }

  const current = questions[idx]
  const highlight = showCard && current ? current.signIndex : null

  const redraw = useCallback(() => {
    const ctx = ctxRef.current
    if (!ctx) return
    drawWheel(ctx, LOGICAL, LOGICAL, { selected: highlight, pulse })
  }, [ctxRef, highlight, pulse])

  useEffect(() => {
    if (canvasReady) redraw()
  }, [canvasReady, redraw])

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
    if (!showCard) return
    const t = setInterval(() => setPulse((p) => (p + 0.06) % 1), 70)
    return () => clearInterval(t)
  }, [showCard])

  const startLevel = useCallback((lv: number) => {
    setLevel(lv)
    setQuestions(makeQuestions(lv))
    setIdx(0)
    setPicked(null)
    setScore(0)
    setCombo(0)
    setMaxCombo(0)
    setFeedback('')
    setShowCard(false)
    setResults([])
    setTimeLeft(TIME_LIMIT)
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

  const handleOption = useCallback(
    (opt: string) => {
      if (screen !== 'playing' || showCard || !current) return
      const ok = opt === current.answer
      const gained = ok ? 100 + Math.min(combo * 10, 50) : 0
      setPicked(opt)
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
        setFeedback(`不对，正确答案是「${current.answer}」`)
      }
      setShowCard(true)
      setResults((r) => [
        ...r,
        { title: current.title, ok, score: gained, detail: current.explain },
      ])
    },
    [screen, showCard, current, combo],
  )

  const nextQuestion = useCallback(() => {
    setShowCard(false)
    setPicked(null)
    setFeedback('')
    if (idx + 1 >= questions.length) {
      setScreen('done')
      return
    }
    setIdx(idx + 1)
  }, [idx, questions.length])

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
          星座星盘大挑战
        </Text>
        <Text className="mt-1 text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>
          把星座知识玩进星盘里 · 娱乐科普
        </Text>
      </View>

      {screen !== 'menu' && (
        <View className="mt-3 flex flex-col">
          <View className="flex flex-row items-center justify-between px-1">
            <Text className="text-base font-semibold" style={{ color: '#ffd97a' }}>得分 {score}</Text>
            <Text className="text-base font-semibold" style={{ color: timeLeft <= 10 ? '#fe2c55' : '#ffffff' }}>
              {timeLeft} 秒
            </Text>
            <Text className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
              {Math.min(idx + 1, questions.length)}/{questions.length} 题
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
          id="wheel-canvas"
          type="2d"
          style={screen === 'menu' ? { width: '62vw', height: '62vw' } : { width: '46vw', height: '46vw' }}
        />
      </View>

      {screen === 'menu' && (
        <View className="mt-4 flex flex-col">
          {canvasInitFailed === true && (
            <Text className="mt-2 text-center text-sm" style={{ color: '#fe2c55' }} onClick={() => initCanvas()}>
              星盘加载失败，点这里重试
            </Text>
          )}
          <View className="mt-2 flex flex-col gap-3">
            {LEVELS.map((l) => (
              <View
                key={l.level}
                className="flex flex-col rounded-2xl px-5 py-4"
                style={{ background: 'rgba(242,193,78,0.10)', border: '1px solid rgba(242,193,78,0.45)' }}
                onClick={() => startLevel(l.level)}
              >
                <Text className="text-lg font-semibold" style={{ color: '#ffd97a' }}>{l.name}</Text>
                <Text className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>{l.desc}</Text>
                <Text className="mt-1 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>8 题 · 90 秒 · 连对有加成 · 答后有知识小卡</Text>
              </View>
            ))}
          </View>
          <Text className="mt-5 text-center text-xs leading-5" style={{ color: 'rgba(255,255,255,0.45)' }}>
            星座内容为娱乐科普，星运签仅供娱乐，不预测、不改运{'\n'}星座连线为示意图，非真实星图
          </Text>
        </View>
      )}

      {screen === 'playing' && current !== undefined && (
        <View className="mt-2 flex flex-col">
          <View className="flex flex-col items-center">
            <Text className="text-2xl font-bold tracking-wide" style={{ color: '#ffd97a' }}>
              {current.title}
            </Text>
            <Text className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>{current.sub}</Text>
          </View>
          <View className="mt-3 flex w-full flex-row flex-wrap justify-between">
            {current.options.map((opt) => {
              const isAnswer = showCard && opt === current.answer
              const isWrongPick = showCard && picked === opt && opt !== current.answer
              return (
                <View
                  key={opt}
                  className="mb-3 flex items-center justify-center rounded-2xl px-2 py-3"
                  style={{
                    width: '48%',
                    background: isAnswer
                      ? 'rgba(19,193,90,0.28)'
                      : isWrongPick
                        ? 'rgba(254,44,85,0.28)'
                        : 'rgba(242,193,78,0.10)',
                    border: `1px solid ${isAnswer ? 'rgba(19,193,90,0.85)' : isWrongPick ? 'rgba(254,44,85,0.85)' : 'rgba(242,193,78,0.45)'}`,
                  }}
                  onClick={() => handleOption(opt)}
                >
                  <Text className="text-center text-base font-semibold" style={{ color: '#ffffff' }}>{opt}</Text>
                </View>
              )
            })}
          </View>
          {!!feedback && (
            <Text className="text-center text-sm font-semibold" style={{ color: '#ffffff' }}>{feedback}</Text>
          )}

          {showCard === true && (
            <View
              className="mt-3 flex flex-col rounded-2xl px-5 py-4"
              style={{ background: 'rgba(10,22,51,0.94)', border: '1px solid rgba(242,193,78,0.55)' }}
            >
              <Text className="text-base font-bold" style={{ color: '#ffd97a' }}>✦ 知识小卡</Text>
              <Text className="mt-2 text-sm leading-6" style={{ color: 'rgba(255,255,255,0.88)' }}>
                {current.explain}
              </Text>
              <View
                className="mt-4 flex items-center justify-center rounded-full py-3"
                style={{ background: '#f2c14e' }}
                onClick={nextQuestion}
              >
                <Text className="text-base font-bold" style={{ color: '#231a04' }}>
                  {idx + 1 >= questions.length ? '看结算' : '下一题'}
                </Text>
              </View>
            </View>
          )}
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
            {timeLeft <= 0 ? ' · 时间到' : ''}
          </Text>
          <View className="mt-4 flex flex-col">
            {results.map((r, i) => (
              <View key={i} className="flex flex-col py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <View className="flex flex-row items-start justify-between">
                  <Text className="flex-1 text-sm" style={{ color: r.ok ? '#ffffff' : 'rgba(255,255,255,0.6)' }}>
                    {r.ok ? '✓' : '✗'} {r.title}
                  </Text>
                  <Text className="text-sm" style={{ color: '#ffd97a' }}>{r.score > 0 ? `+${r.score}` : '0'}</Text>
                </View>
                {!r.ok && (
                  <Text className="mt-1 text-xs leading-5" style={{ color: 'rgba(255,255,255,0.55)' }}>{r.detail}</Text>
                )}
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
                onClick={() => startLevel(level + 1)}
              >
                <Text className="text-base font-bold" style={{ color: '#ffffff' }}>下一关</Text>
              </View>
            )}
          </View>
          <Text className="mt-4 text-center text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
            娱乐科普 · 仅供娱乐，不预测不改运
          </Text>
        </View>
      )}
    </View>
  )
}
