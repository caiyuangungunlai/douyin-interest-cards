/**
 * 《针灸大成》寻穴挑战题库（传统文化学习科普）
 * 坐标为人体图百分比：x 0-100（左→右），y 0-100（头顶→脚底）。
 * bilateral=true 为双侧穴，x 给一侧，镜像 100-x 亦可命中。
 * side 为该穴所在面：front 正面 / back 背面。
 */
export type BodySide = 'front' | 'back'

export interface Acupoint {
  name: string
  meridian: string
  side: BodySide
  x: number
  y: number
  bilateral: boolean
  /** 定位口诀（只讲位置，不讲功效） */
  mnemonic: string
  /** 名字来历 */
  origin: string
  level: 1 | 2
}

export const ACUPOINTS: Acupoint[] = [
  // —— 第一关：任督二脉要穴 ——
  { name: '百会', meridian: '督脉', side: 'back', x: 50, y: 3.5, bilateral: false, mnemonic: '头顶正中，两耳尖连线中点', origin: '百脉在此交会，故名百会', level: 1 },
  { name: '印堂', meridian: '督脉', side: 'front', x: 50, y: 9, bilateral: false, mnemonic: '两眉头连线正中', origin: '眉心如印之堂，故名印堂', level: 1 },
  { name: '大椎', meridian: '督脉', side: 'back', x: 50, y: 15, bilateral: false, mnemonic: '低头时颈后最凸起的骨头下方', origin: '第七颈椎棘突高大，故名大椎', level: 1 },
  { name: '身柱', meridian: '督脉', side: 'back', x: 50, y: 22, bilateral: false, mnemonic: '背部正中，两肩胛冈连线中点', origin: '如身体之支柱，故名身柱', level: 1 },
  { name: '至阳', meridian: '督脉', side: 'back', x: 50, y: 28, bilateral: false, mnemonic: '背部正中，两肩胛下角连线中点', origin: '阳气至极之处，故名至阳', level: 1 },
  { name: '命门', meridian: '督脉', side: 'back', x: 50, y: 39, bilateral: false, mnemonic: '后腰正中，与肚脐相对', origin: '生命之门户，故名命门', level: 1 },
  { name: '腰阳关', meridian: '督脉', side: 'back', x: 50, y: 45, bilateral: false, mnemonic: '后腰正中，骨盆上缘连线中点', origin: '腰部阳气之关隘，故名腰阳关', level: 1 },
  { name: '膻中', meridian: '任脉', side: 'front', x: 50, y: 27, bilateral: false, mnemonic: '胸部正中，两乳头连线中点', origin: '心包居处如宫城，故名膻中', level: 1 },
  { name: '中脘', meridian: '任脉', side: 'front', x: 50, y: 34, bilateral: false, mnemonic: '上腹正中，肚脐上四横指', origin: '胃居中焦如脘，故名中脘', level: 1 },
  { name: '神阙', meridian: '任脉', side: 'front', x: 50, y: 38.5, bilateral: false, mnemonic: '肚脐正中', origin: '神气出入之阙门，故名神阙', level: 1 },
  { name: '气海', meridian: '任脉', side: 'front', x: 50, y: 41.5, bilateral: false, mnemonic: '下腹正中，肚脐下约两横指', origin: '元气汇聚如海，故名气海', level: 1 },
  { name: '关元', meridian: '任脉', side: 'front', x: 50, y: 43.5, bilateral: false, mnemonic: '下腹正中，肚脐下四横指', origin: '元气关藏之处，故名关元', level: 1 },

  // —— 第二关：十二经络常用穴 ——
  { name: '合谷', meridian: '手阳明大肠经', side: 'front', x: 20, y: 57, bilateral: true, mnemonic: '手背虎口，拇食指并拢时肌肉最高处', origin: '两骨相合如谷，故名合谷', level: 2 },
  { name: '曲池', meridian: '手阳明大肠经', side: 'front', x: 22, y: 40, bilateral: true, mnemonic: '屈肘时肘横纹外侧端凹陷处', origin: '经气流注如池，位于曲肘处，故名曲池', level: 2 },
  { name: '足三里', meridian: '足阳明胃经', side: 'front', x: 35.5, y: 72, bilateral: true, mnemonic: '膝盖外侧凹陷下四横指，胫骨外一横指', origin: '距膝三寸，里通脏腑，故名足三里', level: 2 },
  { name: '天枢', meridian: '足阳明胃经', side: 'front', x: 44, y: 38.5, bilateral: true, mnemonic: '肚脐旁开两横指', origin: '天地之气交界的枢纽，故名天枢', level: 2 },
  { name: '三阴交', meridian: '足太阴脾经', side: 'front', x: 43.5, y: 85, bilateral: true, mnemonic: '内踝尖上四横指，胫骨内侧缘后方', origin: '足三条阴经在此交会，故名三阴交', level: 2 },
  { name: '血海', meridian: '足太阴脾经', side: 'front', x: 43, y: 58, bilateral: true, mnemonic: '屈膝时髌骨内上缘上两横指', origin: '血气汇聚如海，故名血海', level: 2 },
  { name: '阴陵泉', meridian: '足太阴脾经', side: 'front', x: 42, y: 70, bilateral: true, mnemonic: '小腿内侧，胫骨内侧髁下缘凹陷处', origin: '阴侧陵下之泉，故名阴陵泉', level: 2 },
  { name: '内关', meridian: '手厥阴心包经', side: 'front', x: 24, y: 52, bilateral: true, mnemonic: '掌侧腕横纹上两横指，两筋之间', origin: '内在关要之处，故名内关', level: 2 },
  { name: '列缺', meridian: '手太阴肺经', side: 'front', x: 21, y: 50, bilateral: true, mnemonic: '两手虎口交叉，食指尖所到腕部凹陷', origin: '裂隙缺口之处，故名列缺', level: 2 },
  { name: '中府', meridian: '手太阴肺经', side: 'front', x: 39, y: 23, bilateral: true, mnemonic: '胸前外侧，锁骨下窝下两横指', origin: '肺气汇聚之府，故名中府', level: 2 },
  { name: '太冲', meridian: '足厥阴肝经', side: 'front', x: 40, y: 94, bilateral: true, mnemonic: '足背第一、二跖骨间凹陷处', origin: '脉气盛大如冲，故名太冲', level: 2 },
  { name: '阳陵泉', meridian: '足少阳胆经', side: 'front', x: 35, y: 69.5, bilateral: true, mnemonic: '小腿外侧，腓骨头前下方凹陷处', origin: '阳侧陵下之泉，故名阳陵泉', level: 2 },
  { name: '环跳', meridian: '足少阳胆经', side: 'back', x: 34, y: 47, bilateral: true, mnemonic: '侧卧屈股时股骨大转子最高点与骶骨裂孔连线外三分之一', origin: '跳跃旋转之枢纽，故名环跳', level: 2 },
  { name: '风市', meridian: '足少阳胆经', side: 'front', x: 33.5, y: 56, bilateral: true, mnemonic: '直立垂手时中指尖所到大腿外侧处', origin: '风气聚集之市，故名风市', level: 2 },
  { name: '肩井', meridian: '足少阳胆经', side: 'front', x: 31, y: 16, bilateral: true, mnemonic: '肩部最高处，大椎与肩峰连线中点', origin: '肩上凹陷如井，故名肩井', level: 2 },
  { name: '风池', meridian: '足少阳胆经', side: 'back', x: 44, y: 12.5, bilateral: true, mnemonic: '颈后枕骨下，两条大筋外侧凹陷处', origin: '风邪易侵之池，故名风池', level: 2 },
  { name: '悬钟', meridian: '足少阳胆经', side: 'front', x: 37.5, y: 84, bilateral: true, mnemonic: '外踝尖上四横指，腓骨前缘', origin: '古时悬挂编钟之处，故名悬钟', level: 2 },
  { name: '太溪', meridian: '足少阴肾经', side: 'back', x: 43, y: 90, bilateral: true, mnemonic: '内踝尖与跟腱之间凹陷处', origin: '肾经原气如溪，故名太溪', level: 2 },
  { name: '涌泉', meridian: '足少阴肾经', side: 'front', x: 40, y: 96.5, bilateral: true, mnemonic: '足底前部，屈趾时足心凹陷处', origin: '肾水如泉涌出，故名涌泉', level: 2 },
  { name: '委中', meridian: '足太阳膀胱经', side: 'back', x: 37.5, y: 68, bilateral: true, mnemonic: '膝后腘横纹正中', origin: '委曲之中，故名委中', level: 2 },
  { name: '承山', meridian: '足太阳膀胱经', side: 'back', x: 38, y: 78, bilateral: true, mnemonic: '小腿后侧，伸直时腓肠肌下凹陷处', origin: '承接山岳之重，故名承山', level: 2 },
  { name: '昆仑', meridian: '足太阳膀胱经', side: 'back', x: 37, y: 90, bilateral: true, mnemonic: '外踝尖与跟腱之间凹陷处', origin: '高大如昆仑山，故名昆仑', level: 2 },
  { name: '肺俞', meridian: '足太阳膀胱经', side: 'back', x: 45, y: 21, bilateral: true, mnemonic: '背部第三胸椎棘突下旁开两横指', origin: '肺气转输之处，故名肺俞', level: 2 },
  { name: '肾俞', meridian: '足太阳膀胱经', side: 'back', x: 45, y: 39, bilateral: true, mnemonic: '后腰第二腰椎棘突下旁开两横指，与命门相平', origin: '肾气转输之处，故名肾俞', level: 2 },
  { name: '后溪', meridian: '手太阳小肠经', side: 'front', x: 19.5, y: 58, bilateral: true, mnemonic: '握拳时小指侧掌横纹头赤白肉际', origin: '经气流注如溪，故名后溪', level: 2 },
  { name: '天宗', meridian: '手太阳小肠经', side: 'back', x: 39, y: 24, bilateral: true, mnemonic: '肩胛骨中央凹陷处', origin: '天部宗气汇聚，故名天宗', level: 2 },
  { name: '外关', meridian: '手少阳三焦经', side: 'back', x: 20.5, y: 52, bilateral: true, mnemonic: '手背腕横纹上两横指，两骨之间', origin: '与内关相对，外在关要，故名外关', level: 2 },
  { name: '支沟', meridian: '手少阳三焦经', side: 'back', x: 22, y: 47, bilateral: true, mnemonic: '手背腕横纹上四横指，两骨之间', origin: '支脉流注如沟，故名支沟', level: 2 },
  { name: '神门', meridian: '手少阴心经', side: 'front', x: 24.5, y: 54, bilateral: true, mnemonic: '掌侧腕横纹小指侧凹陷处', origin: '心神出入之门，故名神门', level: 2 },
  { name: '少海', meridian: '手少阴心经', side: 'front', x: 28, y: 40, bilateral: true, mnemonic: '屈肘时肘横纹内侧端凹陷处', origin: '经气汇聚如海，故名少海', level: 2 },
  { name: '极泉', meridian: '手少阴心经', side: 'front', x: 33, y: 23, bilateral: true, mnemonic: '腋窝中央，腋动脉搏动处', origin: '经气如泉之极，故名极泉', level: 2 },
  { name: '章门', meridian: '足厥阴肝经', side: 'front', x: 36, y: 36, bilateral: true, mnemonic: '侧腹第十一肋游离端下方', origin: '脏气出入之门户，故名章门', level: 2 },
]

/** 子午流注：时辰 → 当令经络（传统文化知识） */
export interface ZiWuQuestion {
  shichen: string
  timeRange: string
  meridian: string
  note: string
}

export const ZIWU: ZiWuQuestion[] = [
  { shichen: '子时', timeRange: '23:00–1:00', meridian: '足少阳胆经', note: '子时胆经当令，古人讲究此时安睡' },
  { shichen: '丑时', timeRange: '1:00–3:00', meridian: '足厥阴肝经', note: '丑时肝经当令，熟睡以养肝血' },
  { shichen: '寅时', timeRange: '3:00–5:00', meridian: '手太阴肺经', note: '寅时肺经当令，气血开始输布全身' },
  { shichen: '卯时', timeRange: '5:00–7:00', meridian: '手阳明大肠经', note: '卯时大肠经当令，天门开，地户开' },
  { shichen: '辰时', timeRange: '7:00–9:00', meridian: '足阳明胃经', note: '辰时胃经当令，早餐宜此时吃' },
  { shichen: '巳时', timeRange: '9:00–11:00', meridian: '足太阴脾经', note: '巳时脾经当令，运化水谷精微' },
  { shichen: '午时', timeRange: '11:00–13:00', meridian: '手少阴心经', note: '午时心经当令，小憩养心' },
  { shichen: '未时', timeRange: '13:00–15:00', meridian: '手太阳小肠经', note: '未时小肠经当令，分清泌浊' },
  { shichen: '申时', timeRange: '15:00–17:00', meridian: '足太阳膀胱经', note: '申时膀胱经当令，津液输布' },
  { shichen: '酉时', timeRange: '17:00–19:00', meridian: '足少阴肾经', note: '酉时肾经当令，藏精纳气' },
  { shichen: '戌时', timeRange: '19:00–21:00', meridian: '手厥阴心包经', note: '戌时心包经当令，喜乐出焉' },
  { shichen: '亥时', timeRange: '21:00–23:00', meridian: '手少阳三焦经', note: '亥时三焦经当令，百脉通泰' },
]

export const ALL_MERIDIANS = Array.from(new Set(ZIWU.map((z) => z.meridian)))

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
