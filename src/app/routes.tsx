import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { Tasks } from "./components/Tasks";
import { Planner } from "./components/Planner";
import { Events } from "./components/Events";
import { Progress } from "./components/Progress";
import { Login } from "./components/Login";
import { AuthProvider } from "./components/AuthContext";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <AuthProvider>
        <Layout />
      </AuthProvider>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: "tasks", element: <Tasks /> },
      { path: "planner", element: <Planner /> },
      { path: "events", element: <Events /> },
      { path: "progress", element: <Progress /> },
    ],
  },
]);
