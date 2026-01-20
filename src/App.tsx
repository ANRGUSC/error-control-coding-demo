import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Simulator } from './pages/Simulator';
import { Quiz } from './pages/Quiz';
import { DigDeeper } from './pages/DigDeeper';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Simulator />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/dig-deeper" element={<DigDeeper />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
