import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
  Navigate,
  Outlet,
} from "react-router-dom";

import Layout from "./Components/HR/Layout";
import Login from "./Pages/Login";
import Employee from "./Pages/Employee";
import HR from "./Pages/HR";
import RegisterEmployee from "./Pages/RegisterEmployee";
import RegisterCompany from "./Pages/RegisterCompany";
import Reports from "./Pages/Reports";
import Alerts from "./Pages/Alerts";
import About from "./Pages/About";

const ProtectedEmployee = () => {
  const token = sessionStorage.getItem("token");
  const employee = sessionStorage.getItem("currentEmployee");

  return token && employee ? <Outlet /> : <Navigate to="/" replace />;
};

const ProtectedHR = () => {
  const token = sessionStorage.getItem("token");
  const hr = sessionStorage.getItem("currentHR");

  return token && hr ? <Outlet /> : <Navigate to="/" replace />;
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />}>
      <Route index element={<Login />} />

      <Route path="register-company" element={<RegisterCompany />} />

      <Route element={<ProtectedEmployee />}>
        <Route path="employee" element={<Employee />} />
      </Route>

      <Route path="hr" element={<ProtectedHR />}>
        <Route index element={<HR />} />
        <Route path="register-employee" element={<RegisterEmployee />} />
        <Route path="reports" element={<Reports />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="about" element={<About />} />
      </Route>
    </Route>
  )
);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
