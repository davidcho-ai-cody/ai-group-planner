import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import HomePage from "./pages/HomePage";
import TripDetailPage from "./pages/TripDetailPage";

const AIPlayground = import.meta.env.DEV
    ? lazy(() => import("./pages/AIPlayground"))
    : null;

function App() {
    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<HomePage />}
                />

                <Route
                    path="/trip/:id"
                    element={<TripDetailPage />}
                />

                {AIPlayground && (
                    <Route
                        path="/playground"
                        element={(
                            <Suspense fallback={<div>Loading Playground...</div>}>
                                <AIPlayground />
                            </Suspense>
                        )}
                    />
                )}

            </Routes>

        </BrowserRouter>
    );
}

export default App;
