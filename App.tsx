
import React from 'react';
import { useStore } from './store/useStore';
import { Layout } from './components/Layout';
import { AramaWorkspace } from './views/AramaWorkspace';
import { KitapligimWorkspace } from './views/KitapligimWorkspace';
import { YazimAsistaniWorkspace } from './views/YazimAsistaniWorkspace';

const App: React.FC = () => {
  const { currentWorkspace } = useStore();

  const renderWorkspace = () => {
    switch (currentWorkspace) {
      case 'Arama':
        return <AramaWorkspace />;
      case 'Kitaplığım':
        return <KitapligimWorkspace />;
      case 'Yazım Asistanı':
        return <YazimAsistaniWorkspace />;
      default:
        return <AramaWorkspace />;
    }
  };

  return (
    <Layout>
      <div className="h-full transition-opacity duration-300">
        {renderWorkspace()}
      </div>
    </Layout>
  );
};

export default App;
