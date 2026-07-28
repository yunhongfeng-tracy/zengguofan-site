import { Routes, Route } from 'react-router';
import { MotionConfig } from 'framer-motion';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import PageStub from '@/pages/PageStub';
import TopicsPage from '@/pages/TopicsPage';
import TopicDetailPage from '@/pages/TopicDetailPage';
import MapPage from '@/pages/MapPage';
import MilestoneDetailPage from '@/pages/MilestoneDetailPage';
import ChaptersPage from '@/pages/ChaptersPage';
import AboutPage from '@/pages/AboutPage';
import { useLenis } from '@/hooks/useLenis';

export default function App() {
  useLenis();

  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="topics" element={<TopicsPage />} />
          <Route path="topics/:slug" element={<TopicDetailPage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="milestones/:slug" element={<MilestoneDetailPage />} />
          <Route path="chapters" element={<ChaptersPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<PageStub title="页面不存在" note="这条山路还没有修好。" />} />
        </Route>
      </Routes>
    </MotionConfig>
  );
}
