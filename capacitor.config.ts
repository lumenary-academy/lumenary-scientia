import type { CapacitorConfig } from "@capacitor/cli";

/**
 * The Lumenary Scientia apps for iOS and Android (ios/, android/). They open on their own start
 * screen, which lists the subjects in the reader's language, and read the lessons on
 * scientia.lumenary.academy; they carry that screen and an offline screen (mobile/www). See the
 * README's "Mobile apps" section, which also describes the way to a fully offline app.
 */
const config: CapacitorConfig = {
  appId: "academy.lumenary.scientia",
  appName: "Lumenary Scientia",
  webDir: "mobile/www",
  backgroundColor: "#faf7f0",
  server: {
    // The site opens in the app; any other address (Lingua, Prep, the source code) in the system browser.
    allowNavigation: ["scientia.lumenary.academy"],
  },
  ios: {
    // The site does not draw under the status bar or the home indicator (no viewport-fit=cover), so
    // the web view keeps it inside the safe area.
    contentInset: "always",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 500,
      backgroundColor: "#172033",
      showSpinner: false,
    },
    SystemBars: {
      // Android: pages without viewport-fit=cover (the site, and the bundled screens) are kept clear
      // of the system bars.
      insetsHandling: "css",
    },
  },
};

export default config;
