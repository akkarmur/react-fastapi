import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryProvider } from './providers';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { LogsList } from './pages/LogsList';

function App() {
    return (
        <QueryProvider>
            <BrowserRouter>
                <Layout>
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/logs" element={<LogsList />} />
                    </Routes>
                </Layout>
            </BrowserRouter>
        </QueryProvider>
    );
}

export default App;
