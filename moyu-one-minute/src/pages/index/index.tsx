import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CustomNavSpace } from '@/components/custom-nav-space'
import { GROUPS, TIPS, TOTAL_SECONDS, MOVE_SECONDS, pickRandom } from '@/game/data'

type Phase = 'idle' | 'running' | 'paused' | 'done'

const WEEK = ['一', '二', '三', '四', '五', '六', '日']

export default function Index() {
  const [groupIdx, setGroupIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [remain, setRemain] = useState(TOTAL_SECONDS)
  const [swing, setSwing] = useState(false)
  const [rounds, setRounds] = useState(0)
  const [stamped, setStamped] = useState(false)
  const [tip, setTip] = useState('')
  const [tipFlip, setTipFlip] = useState(false)
  const [toast, setToast] = useState('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const group = GROUPS[groupIdx]
  const elapsed = TOTAL_SECONDS - remain
  const moveIdx = Math.min(group.moves.length - 1, Math.floor(elapsed / MOVE_SECONDS))
  const move = group.moves[phase === 'done' ? group.moves.length - 1 : moveIdx]
  const progress = phase === 'done' ? 100 : Math.round((elapsed / TOTAL_SECONDS) * 100)
  const todayIdx = (new Date().getDay() + 6) % 7

  useEffect(() => {
    try {
      const params = Taro.getCurrentInstance()?.router?.params as Record<string, string> | undefined
      const idx = GROUPS.findIndex((g) => g.key === params?.group)
      if (idx >= 0) setGroupIdx(idx)
    } catch {
      // 无参数时默认第一组
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback(() => {
    stopTimer()
    timerRef.current = setInterval(() => {
      setSwing((s) => !s)
      setRemain((r) => {
        if (r <= 1) {
          stopTimer()
          setPhase('done')
          setRounds((n) => n + 1)
          setToast('完成一局，可以打卡啦')
          return 0
        }
        return r - 1
      })
    }, 1000)
  }, [stopTimer])

  const onMainButton = useCallback(() => {
    if (phase === 'running') {
      stopTimer()
      setPhase('paused')
    } else if (phase === 'paused') {
      setPhase('running')
      startTimer()
    } else {
      setRemain(TOTAL_SECONDS)
      setPhase('running')
      setToast('')
      startTimer()
    }
  }, [phase, startTimer, stopTimer])

  const onPickGroup = useCallback(
    (idx: number) => {
      stopTimer()
      setGroupIdx(idx)
      setPhase('idle')
      setRemain(TOTAL_SECONDS)
    },
    [stopTimer],
  )

  const onStamp = useCallback(() => {
    if (rounds === 0) {
      setToast('先跟练完一局，再来盖章')
      return
    }
    setStamped(true)
    setToast('今日打卡成功，明天继续偷一分钟')
  }, [rounds])

  const onDrawTip = useCallback(() => {
    setTip((prev) => pickRandom(TIPS, prev || undefined))
    setTipFlip((f) => !f)
  }, [])

  const mainLabel =
    phase === 'running' ? '暂停一下' : phase === 'paused' ? '继续跟练' : phase === 'done' ? '再来一局' : '开始这一分钟'

  return (
    <View className="flex min-h-screen flex-col px-5 pb-8" style={{ background: '#f2fbf4' }}>
      <CustomNavSpace />
      <View className="flex flex-col items-center pt-2">
        <Text className="text-3xl font-black tracking-wide" style={{ color: '#173f2c' }}>
          摸鱼一分钟也不浪费
        </Text>
        <Text className="mt-1 text-sm" style={{ color: 'rgba(23,63,44,0.7)' }}>
          久坐党工位微练 · 坐着就能练 · 每天偷一分钟
        </Text>
      </View>

      <View className="mt-5 flex flex-row">
        {GROUPS.map((g, i) => {
          const active = i === groupIdx
          return (
            <View
              key={g.key}
              className="flex flex-1 items-center justify-center rounded-full py-3"
              style={{
                background: active ? '#22a06b' : '#ffffff',
                border: `2px solid ${active ? '#22a06b' : '#c8f2dc'}`,
                marginRight: i < GROUPS.length - 1 ? 8 : 0,
                minHeight: 52,
                boxShadow: active ? '0 6px 16px rgba(34,160,107,0.38)' : 'none',
              }}
              onClick={() => onPickGroup(i)}
            >
              <Text className="text-base font-black" style={{ color: active ? '#ffffff' : '#1f6b4a' }}>
                {g.label}
              </Text>
            </View>
          )
        })}
      </View>

      <View
        className="relative mt-4 flex flex-row items-center px-5 py-5"
        style={{
          background:
            phase === 'done'
              ? 'linear-gradient(135deg,#ffe9a8 0%,#fff3b8 55%,#ffd6a5 100%)'
              : 'linear-gradient(135deg,#c8f2dc 0%,#eaffd9 55%,#fff3b8 100%)',
          borderRadius: 36,
          boxShadow: '0 10px 24px rgba(34,160,107,0.22)',
          minHeight: 190,
        }}
      >
        <View className="relative" style={{ width: 110, height: 150, flexShrink: 0 }}>
          <View
            className="absolute flex flex-row items-start justify-center"
            style={{
              top: 0,
              left: 33,
              width: 44,
              height: 44,
              background: '#ffe3c2',
              border: '3px solid #173f2c',
              borderRadius: 999,
              transform: swing && phase === 'running' ? 'rotate(-7deg)' : 'rotate(0deg)',
              transition: 'transform 0.6s ease',
            }}
          >
            <Text style={{ color: '#173f2c', fontSize: 15, fontWeight: 900, marginTop: 8 }}>• •</Text>
          </View>
          <View
            className="absolute"
            style={{ top: 46, left: 29, width: 52, height: 58, background: '#22a06b', border: '3px solid #173f2c', borderRadius: 22 }}
          />
          <View
            className="absolute"
            style={{
              top: 52,
              left: 8,
              width: 14,
              height: 52,
              background: '#ffc94d',
              border: '3px solid #173f2c',
              borderRadius: 999,
              transform: phase === 'done' ? 'rotate(150deg)' : swing && phase === 'running' ? 'rotate(58deg)' : 'rotate(28deg)',
              transition: 'transform 0.6s ease',
            }}
          />
          <View
            className="absolute"
            style={{
              top: 52,
              right: 4,
              width: 14,
              height: 52,
              background: '#ffc94d',
              border: '3px solid #173f2c',
              borderRadius: 999,
              transform: phase === 'done' ? 'rotate(-150deg)' : swing && phase === 'running' ? 'rotate(-58deg)' : 'rotate(-28deg)',
              transition: 'transform 0.6s ease',
            }}
          />
          <View className="absolute" style={{ bottom: 4, left: 18, width: 74, height: 12, background: '#ff7a59', borderRadius: 999 }} />
        </View>
        <View className="flex flex-1 flex-col items-center">
          <Text className="text-sm font-bold tracking-widest" style={{ color: '#1f6b4a' }}>
            {phase === 'done' ? '完成啦' : phase === 'running' ? `第 ${moveIdx + 1} / 4 个动作` : group.tagline}
          </Text>
          <Text className="font-black" style={{ color: '#173f2c', fontSize: 76, lineHeight: '84px' }}>
            {phase === 'done' ? 60 : remain}
          </Text>
          <Text className="text-sm font-bold" style={{ color: 'rgba(23,63,44,0.72)' }}>
            {phase === 'done' ? '秒，归你了' : '秒 · 坐着就能练'}
          </Text>
        </View>
      </View>

      <Text className="mt-4 text-center text-3xl font-black" style={{ color: '#173f2c' }}>
        {phase === 'done' ? '这一分钟，归你了' : move.name}
      </Text>
      <Text className="mt-1 text-center text-sm" style={{ color: 'rgba(23,63,44,0.74)' }}>
        {phase === 'done' ? '摸鱼成功，回去继续发光' : `${move.how} · 动作放慢就好`}
      </Text>

      <View className="mt-4" style={{ height: 10, background: '#bfe8d2', borderRadius: 999, overflow: 'hidden' }}>
        <View style={{ height: 10, width: `${progress}%`, background: '#22a06b', borderRadius: 999, transition: 'width 0.9s linear' }} />
      </View>

      <View
        className="mt-4 flex items-center justify-center rounded-full py-4"
        style={{ background: '#22a06b', minHeight: 60, boxShadow: '0 6px 16px rgba(34,160,107,0.42)' }}
        onClick={onMainButton}
      >
        <Text className="text-xl font-black tracking-widest" style={{ color: '#ffffff' }}>
          {mainLabel}
        </Text>
      </View>
      {!!toast && (
        <Text className="mt-3 text-center text-sm font-bold" style={{ color: '#1f6b4a' }}>
          {toast}
        </Text>
      )}

      <Text className="mt-7 text-xl font-black" style={{ color: '#173f2c' }}>
        本组动作 · 每 15 秒换一个
      </Text>
      <View className="mt-3 flex flex-col">
        {group.moves.map((m, i) => {
          const current = phase !== 'idle' && i === moveIdx
          return (
            <View
              key={m.name}
              className="mb-2 flex flex-row items-center rounded-2xl px-4 py-3"
              style={{
                background: current ? '#c8f2dc' : '#ffffff',
                border: `2px solid ${current ? '#22a06b' : '#e2f4e8'}`,
                minHeight: 56,
              }}
            >
              <View
                className="flex items-center justify-center rounded-full"
                style={{ width: 34, height: 34, background: current ? '#22a06b' : '#dff5e6', flexShrink: 0 }}
              >
                <Text className="text-sm font-black" style={{ color: current ? '#ffffff' : '#1f6b4a' }}>
                  {i + 1}
                </Text>
              </View>
              <View className="ml-3 flex flex-1 flex-col">
                <Text className="text-base font-black" style={{ color: '#173f2c' }}>
                  {m.name}
                </Text>
                <Text className="text-sm" style={{ color: 'rgba(23,63,44,0.68)' }}>
                  {m.how}
                </Text>
              </View>
              <Text className="text-sm font-bold" style={{ color: '#1f6b4a' }}>
                15秒
              </Text>
            </View>
          )
        })}
      </View>

      <Text className="mt-6 text-xl font-black" style={{ color: '#173f2c' }}>
        今日打卡
      </Text>
      <View className="mt-3 flex flex-col rounded-3xl px-5 py-5" style={{ background: '#ffffff', border: '2px solid #e2f4e8' }}>
        <View className="flex flex-row items-center justify-between">
          <Text className="text-base font-bold" style={{ color: 'rgba(23,63,44,0.8)' }}>
            今天已完成 {rounds} 局
          </Text>
          <View
            className="flex items-center justify-center rounded-full px-5 py-3"
            style={{ background: stamped ? '#ffc94d' : '#22a06b', minHeight: 50 }}
            onClick={onStamp}
          >
            <Text className="text-base font-black" style={{ color: stamped ? '#173f2c' : '#ffffff' }}>
              {stamped ? '已盖章 ✓' : '今日打卡'}
            </Text>
          </View>
        </View>
        <View className="mt-4 flex flex-row justify-between">
          {WEEK.map((d, i) => {
            const isToday = i === todayIdx
            return (
              <View key={d} className="flex flex-col items-center">
                <View
                  className="flex items-center justify-center rounded-full"
                  style={{
                    width: 38,
                    height: 38,
                    background: isToday && stamped ? '#ffc94d' : isToday ? '#c8f2dc' : '#f2fbf4',
                    border: `2px solid ${isToday ? '#22a06b' : '#e2f4e8'}`,
                  }}
                >
                  <Text className="text-sm font-black" style={{ color: '#173f2c' }}>
                    {isToday && stamped ? '✓' : d}
                  </Text>
                </View>
                <Text className="mt-1 text-xs" style={{ color: 'rgba(23,63,44,0.55)' }}>
                  {isToday ? '今天' : `周${d}`}
                </Text>
              </View>
            )
          })}
        </View>
      </View>

      <Text className="mt-7 text-xl font-black" style={{ color: '#173f2c' }}>
        工间灵感小签
      </Text>
      <View
        className="mt-3 flex flex-col items-center rounded-3xl px-6 py-6"
        style={{
          background: '#fff3b8',
          boxShadow: '0 8px 20px rgba(23,63,44,0.14)',
          transform: tipFlip ? 'rotate(1deg) scale(1.01)' : 'rotate(-1deg) scale(1)',
          transition: 'transform 0.35s ease',
          minHeight: 130,
        }}
      >
        <Text className="text-sm font-bold tracking-widest" style={{ color: '#b07d10' }}>
          {tip ? '今日小签' : '抽一张，换换脑子'}
        </Text>
        <Text className="mt-3 text-center text-xl font-black leading-8" style={{ color: '#173f2c' }}>
          {tip || '点下面按钮，抽一张工间灵感'}
        </Text>
      </View>
      <View
        className="mt-3 flex items-center justify-center rounded-full py-4"
        style={{ background: '#ffffff', border: '2px solid #ffc94d', minHeight: 56 }}
        onClick={onDrawTip}
      >
        <Text className="text-lg font-black tracking-widest" style={{ color: '#b07d10' }}>
          {tip ? '再抽一张' : '抽灵感小签'}
        </Text>
      </View>

      <Text className="mt-6 text-center text-xs leading-5" style={{ color: 'rgba(23,63,44,0.5)' }}>
        娱乐放松，量力而行，不适请休息{'\n'}动作只是工间小活动，不替代专业建议
      </Text>
    </View>
  )
}
