import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/contexts/ThemeContext';
import { useChild } from '@/contexts/ChildContext';
import { speakText, stopSpeaking } from '@/services/speech';
import { apiPost } from '@/lib/api';
import { LANGUAGES } from '@/constants/languages';
import { SupportedLanguage } from '@/types';

const TOPICS = [
  { id: 'animals', label: 'Animals', emoji: '🦁' },
  { id: 'friendship', label: 'Friendship', emoji: '🤝' },
  { id: 'family', label: 'Family', emoji: '👨‍👩‍👧' },
  { id: 'adventure', label: 'Adventure', emoji: '🗺️' },
  { id: 'school', label: 'School', emoji: '🏫' },
  { id: 'nature', label: 'Nature', emoji: '🌿' },
  { id: 'ethiopia', label: 'Ethiopian culture', emoji: '🇪🇹' },
];

type StoryMsg = { role: 'assistant' | 'user'; text: string };

export default function StoryScreen() {
  const { colors } = useTheme();
  const { activeChild } = useChild();
  const [language, setLanguage] = useState<SupportedLanguage>(activeChild?.preferred_language || 'en');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [story, setStory] = useState<StoryMsg[]>([]);
  const [loading, setLoading] = useState(false);
  const [choice, setChoice] = useState('');
  const [error, setError] = useState<string | null>(null);

  const startStory = async () => {
    setLoading(true);
    setError(null);
    setStory([]);
    try {
      const res = await generateStory({
        language,
        ageGroup: activeChild?.age_group || '4-6',
        childName: activeChild?.nickname || 'Friend',
        topic: topic.label,
        history: [],
        userChoice: '',
      });
      setStory([{ role: 'assistant', text: res.story }]);
      speakText(res.story, language);
    } catch (e: any) {
      const fallback = localStory(language, topic.id, activeChild?.nickname || 'Friend');
      setStory([{ role: 'assistant', text: fallback }]);
      setError('Using an offline story. Connect the backend for new AI stories.');
      speakText(fallback, language);
    } finally {
      setLoading(false);
    }
  };

  const continueStory = async (userChoice: string) => {
    const choiceText = userChoice.trim();
    if (!choiceText || loading) return;
    setLoading(true);
    setError(null);
    const nextHistory: StoryMsg[] = [...story, { role: 'user', text: choiceText }];
    setStory(nextHistory);
    setChoice('');
    try {
      const res = await generateStory({
        language,
        ageGroup: activeChild?.age_group || '4-6',
        childName: activeChild?.nickname || 'Friend',
        topic: topic.label,
        history: nextHistory.map((m) => ({ role: m.role, content: m.text })),
        userChoice: choiceText,
      });
      setStory([...nextHistory, { role: 'assistant', text: res.story }]);
      speakText(res.story, language);
    } catch {
      const cont = localContinuation(language, choiceText);
      setStory([...nextHistory, { role: 'assistant', text: cont }]);
      speakText(cont, language);
    } finally {
      setLoading(false);
    }
  };

  const lastAssistant = [...story].reverse().find((m) => m.role === 'assistant');

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => { stopSpeaking(); router.back(); }} style={{ marginBottom: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>AI Story Time</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>Pick a topic and create a story together.</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }}>
          {LANGUAGES.map((l) => {
            const sel = l.code === language;
            return (
              <TouchableOpacity key={l.code} onPress={() => setLanguage(l.code)} style={[styles.chip, { backgroundColor: sel ? colors.primary : colors.surface, borderColor: sel ? colors.primary : colors.border }]}>
                <Text style={{ color: sel ? '#fff' : colors.text, fontWeight: '700' }}>{l.flag} {l.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={[styles.label, { color: colors.text }]}>Choose a topic</Text>
        <View style={styles.topicGrid}>
          {TOPICS.map((t) => {
            const sel = t.id === topic.id;
            return (
              <TouchableOpacity key={t.id} onPress={() => setTopic(t)} style={[styles.topic, { backgroundColor: sel ? colors.primarySoft : colors.surface, borderColor: sel ? colors.primary : colors.border }]}>
                <Text style={{ fontSize: 22 }}>{t.emoji}</Text>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12, marginTop: 4, textAlign: 'center' }}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <PrimaryButton title={story.length ? 'New story' : 'Make a story'} onPress={startStory} loading={loading && story.length === 0} style={{ marginTop: 8 }} />
        {error ? <Text style={{ color: colors.secondary, marginTop: 8, fontSize: 12 }}>{error}</Text> : null}

        {story.length > 0 && (
          <Card style={{ marginTop: 18 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{topic.emoji} {topic.label} story</Text>
              {lastAssistant && (
                <TouchableOpacity onPress={() => speakText(lastAssistant.text, language)}>
                  <Text style={{ color: colors.primary, fontWeight: '800' }}>🔊 Read aloud</Text>
                </TouchableOpacity>
              )}
            </View>
            {story.map((m, i) => (
              <View key={i} style={{ marginBottom: 12 }}>
                {m.role === 'user' ? (
                  <Text style={{ color: colors.primary, fontWeight: '700', marginBottom: 4 }}>You chose: {m.text}</Text>
                ) : (
                  <Text style={{ color: colors.text, fontSize: 16, lineHeight: 26 }}>{m.text}</Text>
                )}
              </View>
            ))}
            {loading && <ActivityIndicator color={colors.primary} style={{ marginVertical: 10 }} />}
          </Card>
        )}

        {story.length > 0 && !loading && (
          <Card style={{ marginTop: 14 }}>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16, marginBottom: 8 }}>What happens next?</Text>
            <Text style={{ color: colors.textMuted, marginBottom: 10, lineHeight: 20 }}>Type your idea, or pick one:</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {suggestions(language).map((s) => (
                <TouchableOpacity key={s} onPress={() => continueStory(s)} style={[styles.suggestion, { backgroundColor: colors.primarySoft }]}>
                  <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={choice}
              onChangeText={setChoice}
              placeholder={language === 'am' ? 'ሃሳብህን ጻፍ...' : language === 'om' ? 'Yaada kee barreessi...' : 'Type your idea...'}
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
            />
            <PrimaryButton title="Continue the story" onPress={() => continueStory(choice)} style={{ marginTop: 10 }} disabled={!choice.trim()} />
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

async function generateStory(payload: any): Promise<{ story: string }> {
  return apiPost<{ story: string }>('/api/story', payload);
}

function suggestions(lang: SupportedLanguage) {
  if (lang === 'am') return ['ጓደኛ ፈልግ', 'ወደ ቤት ሂድ', 'አዲስ ነገር ተማር'];
  if (lang === 'om') return ['Hiriyaa argadhu', 'Mana deemi', 'Waa haaraa baradhu'];
  return ['Find a friend', 'Go home', 'Learn something new'];
}

function localStory(lang: SupportedLanguage, topic: string, name: string): string {
  const stories: Record<SupportedLanguage, Record<string, string>> = {
    en: {
      animals: `One sunny day, ${name} met a small lion cub named Lomi. Lomi was kind but lost. "Can you help me find my home?" Lomi asked. ${name} smiled and said, "Yes! Let's go together." They walked by the river and saw a big elephant. The elephant said, "Follow the green trees." What should ${name} and Lomi do next?`,
      friendship: `${name} and a new friend named Bontu met at school. They both loved to draw. One day, Bontu dropped her crayons. ${name} helped pick them up. "Thank you!" said Bontu. They decided to make a big picture together. What should they draw?`,
      family: `${name} woke up to a happy morning at home. Grandma was making warm bread. "Good morning!" said ${name}. Grandma smiled and asked, "Can you help me count the eggs?" ${name} felt proud to help. What happens next in the kitchen?`,
      adventure: `${name} found a tiny map under a tree. The map showed a path to a shiny hill. "An adventure!" said ${name}. Along the path, there was a red bird singing a song. The bird pointed with its wing. Where should ${name} go?`,
      school: `On the first day of school, ${name} felt a little shy. A friendly teacher said, "Welcome! We are happy you are here." ${name} saw colorful books and a drawing table. A classmate waved hello. What should ${name} do first?`,
      nature: `${name} went to the park and saw a tall tree, bright flowers, and a busy bee. "Hello, little bee," said ${name}. The bee buzzed around a yellow flower. ${name} wanted to learn more about nature. What should ${name} explore next?`,
      ethiopia: `${name} visited a colorful Ethiopian market with family. There were baskets, spices, and beautiful coffee cups. Someone played a happy song. "Akkam! Selam!" people said kindly. ${name} wanted to learn a new word. What should ${name} discover next?`,
    },
    am: {
      animals: `አንድ ቀን ${name} ሎሚ የሚባል ትንሽ የአንበሳ ግልገል አገኘ። ሎሚ ጥሩ ነበር ግን መንገዱን ጠፋ። "ቤቴን እንዳገኝ ትረዳኛለህ?" ብሎ ጠየቀ። ${name} ፈገግ ብሎ "አዎ! አብረን እንሂድ" አለ። በወንዙ አጠገብ ሲመላለሱ ትልቅ ዝሆን አዩ። ዝሆኑ "አረንጓዴውን ዛፎች ተከተሉ" አለ። ${name}ና ሎሚ ቀጥለው ምን ማድረግ አለባቸው?`,
      friendship: `${name} ቦንቱ ከሚባል አዲስ ጓደኛ ጋር በትምህርት ቤት ተገናኙ። ሁለቱም መሳል ይወዱ ነበር። አንድ ቀን ቦንቱ ክሪዮንዎቿን ጣለች። ${name} ልቀቅ አደረገ። "አመሰግናለሁ!" አለች ቦንቱ። አብረው ትልቅ ስዕል ለመሳል ተስማሙ። ምን መሳል አለባቸው?`,
      family: `${name} በደስታ ጠዋት ተነሳ። አያቱ ሞቅ ያለ ዳቦ እያዘጋጀች ነበር። "እንደምን አደሩ!" አለ ${name}። አያቱ ፈገግ ብላ "እንቁላሎቹን ልትቆጥር ልትረዳኝ ትችላለህ?" ጠየቀች። ${name} በመርዳት ኩራት ተሰማው። በኩሽና ውስጥ ቀጥሎ ምን ይሆናል?`,
      adventure: `${name} ከዛፍ ስር ትንሽ ካርታ አገኘ። ካርታው ወደሚያበራ ኮረብታ የሚወስድ መንገድ አሳየ። "ጀብዱ!" አለ ${name}። በመንገዱ ላይ ዘፈን እየዘመረ ቀይ ወፍ ነበር። ወፉ በክንፉ ጠቆመ። ${name} ወዴት መሄድ አለበት?`,
      school: `በመጀመሪያው የትምህርት ቀን ${name} ትንሽ አፈረ። ተግባቢ መምህርት "እንኳን በደህና መጣህ! እዚህ መሆንህ ደስ ይለናል" አለች። ${name} ባለቀለም መጽሐፍትና የስዕል ጠረጴዛ አየ። አንድ የክፍል ጓደኛ እጁን አውለበለበ። ${name} መጀመሪያ ምን ማድረግ አለበት?`,
      nature: `${name} ወደ መናፈሻ ቤት ሄዶ ረዣዥም ዛፍ፣ ደምቀ አበቦችና ትጉህ ንብ አየ። "ሰላም ትንሽ ንብ" አለ ${name}። ንቧ በቢጫ አበባ ዙሪያ ዘመረች። ${name} ስለ ተፈጥሮ የበለጠ መማር ፈለገ። ቀጥሎ ምን ያስሱ?`,
      ethiopia: `${name} ከቤተሰቡ ጋር ደምቀ የኢትዮጵያ ገበያ ጎበኘ። ሽመላዎች፣ ቅመሞችና ቆንጆ የቡና ስኒዎች ነበሩ። አንድ ሰው ደስ የሚል ዘፈን ተጫወተ። "አካም! ሰላም!" ሰዎቹ በደግነት አሉ። ${name} አዲስ ቃል መማር ፈለገ። ቀጥሎ ምን ያግኝ?`,
    },
    om: {
      animals: `Gaaf tokko ${name} ilmoo leencaa xiqqoo maqaan isaa Lomi jedhamu arge. Lomi gaarii ture garuu mana isaa bade. "Mana koo argachuu na gargaartaa?" jedhe. ${name} ni musee, "Eeyyee! Waliin haa deemnu" jedhe. Karaa irratti arba guddaa argan. Arbi, "Mukkeen magariisa duukaa bu'aa" jedhe. Itti aansuun maal godhu?`,
      friendship: `${name} fi hiriyaan haaraan Bontuu mana barumsaa keessatti wal argan. Lamaanuu fakkii kaasuu jaallatu. Gaaf tokko Bontuun qalama halluu ishee lafa buuse. ${name} gargaare. "Galatoomi!" jette Bontuun. Waliin fakkii guddaa kaasuu murteessan. Maal kaasu?`,
      family: `${name} ganama gammachuu qabuun dammaqe. Akkawoonni isaa daabboo ho'aa tolchaa turan. "Akkam bulte?" jedhe ${name}. Akkawoon ni mufatan. Itti aansuun maal ta'a?`,
      adventure: `${name} muka jala kaartaa xiqqoo arge. Kaartaan sun gara gaara ifu agarsiisa ture. "Imala!" jedhe ${name}. Itti aansuun eessa deema?`,
      school: `Guyyaa jalqabaa mana barumsaa ${name} xiqqoo ni saalfate. Barsiisaan "Baga nagaan dhufte!" jedhe. ${name} kitaabota halluu qabu arge. Itti aansuun maal godha?`,
      nature: `${name} paarkii deeme muka dheeraa, daraaraa bareedaa fi kanniisaa hojjataa arge. "Akkam kanniisaa xiqqoo" jedhe ${name}. Itti aansuun maal qorata?`,
      ethiopia: `${name} maatii waliin gabaa Itoophiyaa bareedaa daawwe. Guuboo, urgooftuu fi siinii buna bareedaa arge. Namoonni "Akkam! Selam!" jedhan. Itti aansuun maal baruuf barbaada?`,
    },
  };
  const langStories = stories[lang];
  return langStories[topic] || langStories.animals;
}

function localContinuation(lang: SupportedLanguage, choice: string): string {
  if (lang === 'am') return `ጥሩ ምርጫ! "${choice}" በጣም አሪፍ ይመስላል። ጀግኖቻችን ፈገግ ብለው ቀጠሉ። አዲስ ነገር ተማሩ እና አዲስ ጓደኛ አገኙ። ቀጥሎ ምን እንዲሆን ትፈልጋለህ?`;
  if (lang === 'om') return `Filannoo gaarii! "${choice}" baay'ee gaariidha. Gootonni keenya gammachuun itti fufan, hiriyaa haaraa argatan. Waliin baratan, waliin taphatanis. Itti aansuun maal akka ta'u barbaadda?`;
  return `Great choice! "${choice}" sounds wonderful. Our heroes smiled and kept going. They learned something new and made a new friend along the way. What would you like to happen next?`;
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900' },
  sub: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  label: { fontSize: 16, fontWeight: '800', marginTop: 18, marginBottom: 10 },
  topicGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  topic: { width: '30%', paddingVertical: 14, borderRadius: 16, borderWidth: 2, alignItems: 'center' },
  suggestion: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
});
