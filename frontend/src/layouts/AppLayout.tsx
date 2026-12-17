import Header from "@/components/Header"
import { Outlet } from "react-router-dom"
import { Toaster } from "sonner"
import { useAppSelector } from "@/app/hooks"

function AppLayout() {
  const { isLoggedIn } = useAppSelector((state) => state.auth);
  const showHeader = isLoggedIn;

  return (
    <>
        {showHeader && <Header />}
        <Outlet />
        <Toaster />
    </>
)
}

export default AppLayout