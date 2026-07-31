import { useState } from "react"
import Marketing from "./pages/Marketing"
import Dashboard from "./pages/Dashboard"
import OverlayBuilder from "./pages/OverlayBuilder"
import Analytics from "./pages/Analytics"
import Auth from "./pages/Auth"
import Upload from "./pages/Upload"
import Billing from "./pages/Billing"
import Settings from "./pages/Settings"
import Showcase from "./pages/Showcase"
import Nav from "./components/Nav"

type Page = "marketing" | "showcase" | "login" | "signup" | "dashboard" | "upload" | "editor" | "analytics" | "billing" | "settings"

export default function App() {
  const [page, setPage] = useState<Page>("marketing")
  const [authed, setAuthed] = useState(false)

  const navigate = (p: string) => setPage(p as Page)

  const handleAuth = () => {
    setAuthed(true)
    setPage("dashboard")
  }

  const handleSignOut = () => {
    setAuthed(false)
    setPage("marketing")
  }

  if (!authed && (page === "login" || page === "signup")) {
    return (
      <Auth
        mode={page === "login" ? "login" : "signup"}
        onAuth={handleAuth}
        navigate={navigate}
      />
    )
  }

  if (!authed && page === "marketing") {
    return <Marketing navigate={navigate} />
  }

  if (page === "showcase") {
    return <Showcase navigate={navigate} />
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#14161A" }}>
      <Nav page={page} navigate={navigate} onSignOut={handleSignOut} />
      <main
        style={{
          flex: 1,
          marginLeft: 220,
          overflowY: "auto",
          minHeight: "100vh",
        }}
      >
        {page === "dashboard" && <Dashboard navigate={navigate} />}
        {page === "upload" && <Upload navigate={navigate} />}
        {page === "editor" && <OverlayBuilder navigate={navigate} />}
        {page === "analytics" && <Analytics />}
        {page === "billing" && <Billing />}
        {page === "settings" && <Settings />}
      </main>
    </div>
  )
}
