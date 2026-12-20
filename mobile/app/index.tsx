import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const CREAM = "#FBF6EE";
const INK = "#171512";
const MUTED = "#77716A";
const ORANGE = "#E87535";

function isOffline(state: NetInfoState) {
  return state.isConnected === false || state.isInternetReachable === false;
}

function LaunchScreen() {
  const rotation = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spin = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1700,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 850, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 850, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      ])
    );
    spin.start();
    breathe.start();
    return () => {
      spin.stop();
      breathe.stop();
    };
  }, [pulse, rotation]);

  const spinStyle = {
    transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }],
  };
  const logoStyle = {
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }),
    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] }) }],
  };

  return (
    <View style={styles.launchScreen}>
      <View style={styles.launchCenter}>
        <View style={styles.logoStage}>
          <Animated.View style={[styles.loadingOrbit, spinStyle]}>
            <View style={styles.orbitAccent} />
          </Animated.View>
          <Animated.Image
            source={require("../assets/icon.png")}
            resizeMode="contain"
            style={[styles.launchLogo, logoStyle]}
          />
        </View>
        <Text style={styles.launchWordmark}><Text style={styles.launchMifi}>Mifi</Text>Tech</Text>
        <Text style={styles.launchTagline}>WEBSITES · APPS · DIGITAL SOLUTIONS</Text>
        <View style={styles.loadingTrack}><View style={styles.loadingTrackFill} /></View>
        <Text style={styles.launchStatus}>Getting things ready…</Text>
      </View>
      <View style={styles.launchFooter}><View style={styles.footerLine} /><Text style={styles.footerText}>MADE WITH CARE BY MIFITECH</Text></View>
    </View>
  );
}

const APP_ONLY_DOWNLOAD_GUARD = `
(function () {
  document.documentElement.setAttribute('data-mifitech-app', 'true');
  var styleId = 'mifitech-app-download-visibility';
  function applyAppStyles() {
    if (document.getElementById(styleId)) return;
    var style = document.createElement('style');
    style.id = styleId;
    style.textContent = 'a[href="/download"],a[href^="/download?"],a[href="/mifitech.apk"],a[href^="/mifitech.apk?"]{display:none!important;visibility:hidden!important;pointer-events:none!important}';
    (document.head || document.documentElement).appendChild(style);
  }
  applyAppStyles();
  new MutationObserver(applyAppStyles).observe(document.documentElement, { childList: true, subtree: true });
  true;
})();
`;

export default function Home() {
  const insets = useSafeAreaInsets();
  const web = useRef<WebView>(null);
  const [offline, setOffline] = useState(false);
  const [pageFailed, setPageFailed] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const disconnected = isOffline(state);
      setOffline(disconnected);
      if (disconnected) setPageFailed(false);
      if (!disconnected) {
        setPageFailed(false);
        web.current?.reload();
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (offline || pageFailed) return false;
      web.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, [offline, pageFailed]);

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      const state = await NetInfo.fetch();
      const disconnected = isOffline(state);
      setOffline(disconnected);
      if (!disconnected) {
        setPageFailed(false);
        web.current?.reload();
      }
    } finally {
      setChecking(false);
    }
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {offline || pageFailed ? (
        <View style={[styles.offlinePage, { paddingBottom: 18 + insets.bottom }]}>
          <View style={styles.brandRow}>
            <Image source={require("../assets/icon.png")} style={styles.brandLogo} resizeMode="contain" />
            <View>
              <Text style={styles.brandName}>MifiTech</Text>
              <Text style={styles.brandTagline}>Websites · Apps · Digital Solutions</Text>
            </View>
          </View>

          <View style={styles.centerContent}>
            <View style={styles.illustrationOuter}>
              <View style={styles.illustrationInner}>
                <Text style={styles.wifiGlyph}>⌁</Text>
                <View style={styles.offlineSlash} />
              </View>
              <View style={styles.statusDot} />
            </View>
            <Text style={styles.eyebrow}>CONNECTION INTERRUPTED</Text>
            <Text style={styles.heading}>You're offline.</Text>
            <Text style={styles.description}>
              It looks like your internet connection is unavailable. Turn on Wi-Fi or mobile data, then try again.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Refresh connection and reload MifiTech"
              onPress={refresh}
              disabled={checking}
              style={({ pressed }) => [styles.refreshButton, pressed && styles.refreshButtonPressed, checking && styles.refreshButtonDisabled]}
            >
              <Text style={styles.refreshIcon}>{checking ? "…" : "↻"}</Text>
              <Text style={styles.refreshText}>{checking ? "Checking connection" : "Refresh"}</Text>
            </Pressable>
            <Text style={styles.helperText}>Your MifiTech app will be ready when you're back online.</Text>
          </View>

          <View style={styles.footer}>
            <View style={styles.footerLine} />
            <Text style={styles.footerText}>MADE WITH CARE BY MIFITECH</Text>
          </View>
        </View>
      ) : (
        <WebView
          ref={web}
          source={{ uri: "https://mifitech.top/builder/dashboard" }}
          userAgent="Mozilla/5.0 (Linux; Android 12; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36 MifiTechAndroidApp/1.0.4"
          injectedJavaScriptBeforeContentLoaded={APP_ONLY_DOWNLOAD_GUARD}
          injectedJavaScript={APP_ONLY_DOWNLOAD_GUARD}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          cacheEnabled
          startInLoadingState
          renderLoading={() => <LaunchScreen />}
          allowsBackForwardNavigationGestures
          onError={() => setPageFailed(true)}
          onHttpError={(event) => {
            if (event.nativeEvent.statusCode >= 500) setPageFailed(true);
          }}
          onLoad={() => setPageFailed(false)}
          style={styles.webView}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CREAM },
  webView: { flex: 1, backgroundColor: CREAM },
  launchScreen: { ...StyleSheet.absoluteFillObject, zIndex: 10, backgroundColor: CREAM, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  launchCenter: { alignItems: "center", justifyContent: "center", flex: 1 },
  logoStage: { width: 164, height: 164, alignItems: "center", justifyContent: "center" },
  loadingOrbit: { position: "absolute", width: 148, height: 148, borderRadius: 74, borderWidth: 2, borderColor: "#E9DCCB", borderRightColor: ORANGE, borderTopColor: ORANGE },
  orbitAccent: { position: "absolute", top: 9, right: 19, width: 8, height: 8, borderRadius: 4, backgroundColor: ORANGE },
  launchLogo: { width: 104, height: 104, borderRadius: 27 },
  launchWordmark: { marginTop: 23, color: INK, fontSize: 29, fontWeight: "900", letterSpacing: -1.5 },
  launchMifi: { color: ORANGE },
  launchTagline: { marginTop: 8, color: "#93887C", fontSize: 8, fontWeight: "800", letterSpacing: 1.8 },
  loadingTrack: { width: 126, height: 3, marginTop: 34, borderRadius: 3, backgroundColor: "#E9DFD3", overflow: "hidden" },
  loadingTrackFill: { width: "42%", height: 3, borderRadius: 3, backgroundColor: ORANGE, alignSelf: "center" },
  launchStatus: { marginTop: 13, color: "#91877B", fontSize: 11, letterSpacing: 0.2 },
  launchFooter: { position: "absolute", bottom: 27, alignItems: "center", gap: 12 },
  offlinePage: { flex: 1, backgroundColor: CREAM, paddingHorizontal: 28, paddingTop: 18, paddingBottom: 18 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 11 },
  brandLogo: { width: 42, height: 42, borderRadius: 12 },
  brandName: { color: INK, fontSize: 18, fontWeight: "800", letterSpacing: -0.5 },
  brandTagline: { color: MUTED, fontSize: 9, marginTop: 2, letterSpacing: 0.15 },
  centerContent: { flex: 1, alignItems: "center", justifyContent: "center", paddingBottom: 22 },
  illustrationOuter: { width: 164, height: 164, borderRadius: 82, backgroundColor: "#F3E8D9", alignItems: "center", justifyContent: "center", marginBottom: 36 },
  illustrationInner: { width: 112, height: 112, borderRadius: 56, backgroundColor: "#FFFDF9", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#EADBC8" },
  wifiGlyph: { color: ORANGE, fontSize: 76, lineHeight: 86, fontWeight: "300", transform: [{ rotate: "90deg" }], marginTop: -9 },
  offlineSlash: { position: "absolute", width: 74, height: 5, borderRadius: 4, backgroundColor: INK, transform: [{ rotate: "-45deg" }] },
  statusDot: { position: "absolute", right: 4, bottom: 8, width: 23, height: 23, borderRadius: 12, backgroundColor: ORANGE, borderWidth: 4, borderColor: CREAM },
  eyebrow: { color: ORANGE, fontSize: 10, fontWeight: "800", letterSpacing: 2.2, marginBottom: 13 },
  heading: { color: INK, fontSize: 34, fontWeight: "800", letterSpacing: -1.5, textAlign: "center" },
  description: { color: MUTED, fontSize: 15, lineHeight: 24, textAlign: "center", marginTop: 13, maxWidth: 310 },
  refreshButton: { marginTop: 28, minWidth: 174, height: 54, paddingHorizontal: 25, borderRadius: 16, backgroundColor: INK, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  refreshButtonPressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
  refreshButtonDisabled: { opacity: 0.7 },
  refreshIcon: { color: "#FFFFFF", fontSize: 23, lineHeight: 25, fontWeight: "500" },
  refreshText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  helperText: { color: "#938A80", fontSize: 11, lineHeight: 18, textAlign: "center", marginTop: 17, maxWidth: 270 },
  footer: { alignItems: "center", gap: 13 },
  footerLine: { width: 38, height: 3, borderRadius: 2, backgroundColor: ORANGE },
  footerText: { color: "#A69B8E", fontSize: 9, fontWeight: "700", letterSpacing: 2.1 },
});
