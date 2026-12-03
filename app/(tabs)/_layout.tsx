import { Tabs } from 'expo-router';
import { BookOpen, Bookmark, Settings } from 'lucide-react-native';
import { useTheme, GOLD } from '@/hooks/useTheme';

export default function TabsLayout() {
  const { colors, dark } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: GOLD,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: dark ? 'rgba(18,20,23,0.92)' : 'rgba(255,255,255,0.92)',
          borderTopColor: 'rgba(197,160,89,0.25)',
          height: 88,
          paddingBottom: 24,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'Inter-SemiBold',
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'القارئ',
          tabBarIcon: ({ color }) => <BookOpen size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="bookmarks"
        options={{
          title: 'المحفوظات',
          tabBarIcon: ({ color }) => <Bookmark size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'الإعدادات',
          tabBarIcon: ({ color }) => <Settings size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
