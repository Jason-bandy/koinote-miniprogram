import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import { listMistakes, listVocabulary } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { formatShort } from '@/utils/format'
import type { MistakeItem, MistakeType, VocabularyItem } from '@/types/study'
import './index.scss'

type TabKey = 'vocabulary' | 'mistakes'

const MISTAKE_TYPE_LABELS: Record<MistakeType, string> = {
  word: '单词',
  sentence: '句子',
  grammar: '语法',
}

export default function StudyPage() {
  const { isAuthenticated } = useAuthStore()
  const [tab, setTab] = useState<TabKey>('vocabulary')
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([])
  const [mistakes, setMistakes] = useState<MistakeItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useDidShow(() => {
    if (!isAuthenticated) return
    void loadData()
  })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [vocab, mist] = await Promise.all([
        listVocabulary({ limit: 200 }),
        listMistakes({ limit: 200 }),
      ])
      setVocabulary(vocab)
      setMistakes(mist)
    } catch (e) {
      console.error('加载学习本失败', e)
      Taro.showToast({ title: '加载失败，请稍后重试', icon: 'none' })
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <View className='study-page'>
        <View className='study-empty'>
          <Text className='study-empty-icon'>📚</Text>
          <Text className='study-empty-title'>登录后查看学习本</Text>
          <Text className='study-empty-hint'>
            在 KoiNote App 同传/跟读时收藏的生词和错题会同步到这里
          </Text>
          <View
            className='study-login-btn'
            onClick={() => Taro.navigateTo({ url: '/pages/login/index' })}
          >
            <Text>去登录</Text>
          </View>
        </View>
      </View>
    )
  }

  const items = tab === 'vocabulary' ? vocabulary : mistakes

  return (
    <View className='study-page'>
      {/* Tabs */}
      <View className='study-tabs'>
        <View
          className={`study-tab ${tab === 'vocabulary' ? 'study-tab--active' : ''}`}
          onClick={() => setTab('vocabulary')}
        >
          <Text>生词本 {vocabulary.length > 0 ? vocabulary.length : ''}</Text>
        </View>
        <View
          className={`study-tab ${tab === 'mistakes' ? 'study-tab--active' : ''}`}
          onClick={() => setTab('mistakes')}
        >
          <Text>错题本 {mistakes.length > 0 ? mistakes.length : ''}</Text>
        </View>
      </View>

      <ScrollView scrollY className='study-scroll'>
        {isLoading && items.length === 0 && (
          <Text className='study-loading'>加载中...</Text>
        )}

        {!isLoading && items.length === 0 && (
          <View className='study-empty'>
            <Text className='study-empty-icon'>
              {tab === 'vocabulary' ? '📖' : '✍️'}
            </Text>
            <Text className='study-empty-title'>
              {tab === 'vocabulary' ? '还没有生词' : '还没有错题'}
            </Text>
            <Text className='study-empty-hint'>
              在 KoiNote App 的同传界面长按词句即可收藏，数据会自动同步
            </Text>
          </View>
        )}

        {tab === 'vocabulary' &&
          vocabulary.map((item) => (
            <View key={item.id} className='study-card'>
              <View className='study-card-head'>
                <Text className='study-word'>{item.word}</Text>
                {item.phonetic && (
                  <Text className='study-phonetic'>{item.phonetic}</Text>
                )}
              </View>
              {item.translation && (
                <Text className='study-translation'>{item.translation}</Text>
              )}
              {item.context && (
                <Text className='study-context'>{item.context}</Text>
              )}
              <View className='study-card-foot'>
                <Text className='study-meta'>
                  {item.source_lang} → {item.target_lang}
                </Text>
                <Text className='study-meta'>
                  {item.review_count > 0
                    ? `复习 ${item.review_count} 次`
                    : '未复习'}
                  {' · '}
                  {formatShort(item.created_at)}
                </Text>
              </View>
            </View>
          ))}

        {tab === 'mistakes' &&
          mistakes.map((item) => (
            <View key={item.id} className='study-card'>
              <View className='study-card-head'>
                <Text className='study-mistake-type'>
                  {MISTAKE_TYPE_LABELS[item.type] ?? item.type}
                </Text>
              </View>
              <Text className='study-original'>{item.original_text}</Text>
              {item.correction && (
                <Text className='study-correction'>✓ {item.correction}</Text>
              )}
              {item.translation && (
                <Text className='study-translation'>{item.translation}</Text>
              )}
              {item.note && <Text className='study-note'>备注：{item.note}</Text>}
              <View className='study-card-foot'>
                <Text className='study-meta'>
                  {item.review_count > 0
                    ? `复习 ${item.review_count} 次`
                    : '未复习'}
                </Text>
                <Text className='study-meta'>{formatShort(item.created_at)}</Text>
              </View>
            </View>
          ))}

        <View style={{ height: '40rpx' }} />
      </ScrollView>
    </View>
  )
}
