import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StaffPinGate } from "./components/StaffPinGate";
import { AdminPage } from "./pages/AdminPage";
import { CashierPage } from "./pages/CashierPage";
import { FloorPage } from "./pages/FloorPage";
import { KitchenPage } from "./pages/KitchenPage";
import { MenuPage } from "./pages/MenuPage";
import { OrderTrackingPage } from "./pages/OrderTrackingPage";
import { WelcomePage } from "./pages/WelcomePage";
import { ZaiqaProvider } from "./store/ZaiqaStore";

export default function App() {
  return (
    <ZaiqaProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/:tableId" element={<MenuPage />} />
          <Route path="/order/:orderId" element={<OrderTrackingPage />} />
          <Route
            path="/floor"
            element={
              <StaffPinGate role="floor">
                <FloorPage />
              </StaffPinGate>
            }
          />
          <Route
            path="/kitchen"
            element={
              <StaffPinGate role="kitchen">
                <KitchenPage />
              </StaffPinGate>
            }
          />
          <Route
            path="/cashier"
            element={
              <StaffPinGate role="cashier">
                <CashierPage />
              </StaffPinGate>
            }
          />
          <Route
            path="/admin"
            element={
              <StaffPinGate role="admin">
                <AdminPage />
              </StaffPinGate>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ZaiqaProvider>
  );
}
