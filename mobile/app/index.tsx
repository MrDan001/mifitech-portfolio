import React from "react";
import { BackHandler, Platform, View } from "react-native";
import { WebView } from "react-native-webview";
import { useEffect, useRef } from "react";
export default function Home(){
 const web=useRef<WebView>(null);
 useEffect(()=>{if(Platform.OS!=="android")return;const sub=BackHandler.addEventListener("hardwareBackPress",()=>{web.current?.goBack();return true;});return ()=>sub.remove();},[]);
 return <View style={{flex:1,backgroundColor:"#fbf6ee"}}><WebView ref={web} source={{uri:"https://mifitech.top"}} javaScriptEnabled domStorageEnabled sharedCookiesEnabled cacheEnabled startInLoadingState allowsBackForwardNavigationGestures/></View>;
}
