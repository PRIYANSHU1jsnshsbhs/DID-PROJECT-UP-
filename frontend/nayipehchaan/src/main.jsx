import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { WagmiWrapper } from "./lib/WagmiProvider.jsx";
import './index.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <WagmiWrapper>
      <App />
    </WagmiWrapper>
  );
} else {
  console.error('Root element not found');
}

