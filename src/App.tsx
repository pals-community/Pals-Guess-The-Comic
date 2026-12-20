import { UltraRouter } from "ultra-light-js";
import { SetupPage } from "./pages/setup-page";
import { PlayPage } from "./pages/play-page";
import { ModePage } from "./pages/mode-page";
import { CoverSetupPage } from "./pages/cover-setup-page";
import { CoverPlayPage } from "./pages/cover-play-page";
import { RoomPage } from "./pages/room-page";
import { RoomMatchPage } from "./pages/room-match-page";
import { LeaderboardPage } from "./pages/leaderboard-page";
import { Layout } from "./components/layout/layout";
import { enterMode, type Mode } from "./store/cover.store";

export function App() {

  const inMode = (mode: Mode, page: () => HTMLElement) => {
    return () => {
      enterMode(mode);

      return page();
    };
  };

  return (
    <Layout>
      <UltraRouter
        routes={[
          { path: "/", component: inMode("none", ModePage) },
          { path: "/custom", component: inMode("custom", SetupPage) },
          { path: "/play", component: inMode("custom", PlayPage) },
          { path: "/cover", component: inMode("cover", CoverSetupPage) },
          { path: "/cover/play", component: inMode("cover", CoverPlayPage) },
          { path: "/cover/room", component: inMode("cover", RoomPage) },
          { path: "/cover/room/play", component: inMode("cover", RoomMatchPage) },
          { path: "/leaderboard", component: inMode("none", LeaderboardPage) },
          { path: "/*", component: inMode("none", ModePage) },
        ]}
      />
    </Layout>
  );
  
}
