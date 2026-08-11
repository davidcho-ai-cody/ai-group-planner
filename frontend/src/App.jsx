import { BrowserRouter, Routes, Route } from "react-router-dom";

import HomePage from "./pages/HomePage";
import TripDetailPage from "./pages/TripDetailPage";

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

            </Routes>

        </BrowserRouter>
    );
}

export default App;