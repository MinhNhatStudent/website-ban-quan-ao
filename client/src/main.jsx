import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { routes } from './routes/index';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from './store/Provider';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <Provider>
            <Router>
                <Routes>
                    {routes.map(({ path, component }) => (
                        <Route key={path} path={path} element={component} />
                    ))}
                </Routes>
            </Router>
        </Provider>
    </StrictMode>,
);
