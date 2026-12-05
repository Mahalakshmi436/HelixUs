import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { AuthScreen } from "./src/features/authentication/AuthScreen";
import { WelcomeScreen } from "./src/features/authentication/WelcomeScreen";
import { CalorieSetupScreen } from "./src/features/calorie-calculator/CalorieSetupScreen";
import { OnboardingScreen } from "./src/features/onboarding/OnboardingScreen";
import { WorkspaceHomePlaceholder } from "./src/features/onboarding/WorkspaceHomePlaceholder";
import { SharedSpaceScreen } from "./src/features/shared-space/SharedSpaceScreen";
import { useAppTheme } from "./src/hooks/useAppTheme";
import { restoreSessionUser } from "./src/services/auth-service";
import { fetchUserProfileAndTarget } from "./src/services/profile-service";
import { fetchUserSharedSpace } from "./src/services/shared-space-service";
import { useAppStore } from "./src/stores/app-store";

export default function App() {
  const { isDark } = useAppTheme();
  const route = useAppStore((s) => s.route);
  const setSessionUser = useAppStore((s) => s.setSessionUser);
  const setSharedSpaceData = useAppStore((s) => s.setSharedSpaceData);
  const setProfile = useAppStore((s) => s.setProfile);
  const setGoalAndTarget = useAppStore((s) => s.setGoalAndTarget);
  const setRoute = useAppStore((s) => s.setRoute);

  useEffect(() => {
    let active = true;
    restoreSessionUser()
      .then(async (user) => {
        if (!active || !user) {
          return;
        }
        setSessionUser(user);
        const [{ space, members }, { profile, target }] = await Promise.all([
          fetchUserSharedSpace(user.id),
          fetchUserProfileAndTarget(user.id),
        ]);
        if (!active) {
          return;
        }
        setSharedSpaceData(space, members);
        if (profile) {
          setProfile(profile);
        }
        if (target) {
          setGoalAndTarget(null, target);
        }
        if (!space) {
          setRoute("shared_space");
        } else if (profile && target) {
          setRoute("home");
        } else {
          setRoute("onboarding");
        }
      })
      .catch(() => {
        // Keep welcome route if session restore fails
      });

    return () => {
      active = false;
    };
  }, [setGoalAndTarget, setProfile, setRoute, setSessionUser, setSharedSpaceData]);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      {route === "welcome" && <WelcomeScreen />}
      {route === "auth" && <AuthScreen />}
      {route === "shared_space" && <SharedSpaceScreen />}
      {route === "onboarding" && <OnboardingScreen />}
      {route === "calorie_setup" && <CalorieSetupScreen />}
      {route === "home" && <WorkspaceHomePlaceholder />}
    </>
  );
}
