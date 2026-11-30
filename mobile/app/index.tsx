import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BackHandler,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const CREAM = "#FBF6EE";
const INK = "#171512";
const MUTED = "#77716A";
const ORANGE = "#E87535";

function isOffline(state: NetInfoState) {
  return state.isConnected === false || state.isInternetReachable === false;
}

export default function Home() {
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
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      {offline || pageFailed ? (
        <View style={styles.offlinePage}>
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
          source={{ uri: "https://mifitech.top" }}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          cacheEnabled
          startInLoadingState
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
