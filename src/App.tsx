import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { TypePage } from '@/pages/TypePage';
import { CalculatePage } from '@/pages/CalculatePage';
import { DiagramPage } from '@/pages/DiagramPage';
import { ListPage } from '@/pages/ListPage';
import { ExportPage } from '@/pages/ExportPage';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<TypePage />} />
          <Route path="/calculate" element={<CalculatePage />} />
          <Route path="/diagram" element={<DiagramPage />} />
          <Route path="/list" element={<ListPage />} />
          <Route path="/export" element={<ExportPage />} />
          <Route path="*" element={<TypePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
