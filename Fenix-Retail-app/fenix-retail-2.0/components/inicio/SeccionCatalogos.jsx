import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Pressable,
  Animated,
  ActivityIndicator,
  Linking,
  useWindowDimensions,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { supabase } from "../../lib/supabase";
import MinimalistTabBar from "../MinimalistTabBar";

const Tab = createMaterialTopTabNavigator();

const SeccionCatalogos = ({ catalogos, setCatalogos }) => {
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [catalogoLayout, setCatalogoLayout] = useState(null);
  const [tarifarioLayout, setTarifarioLayout] = useState(null);
  const lastTapTimeRef = useRef(null);
  const hintAnim = useRef(new Animated.Value(0)).current;

  // Detección de orientación
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const [catalogFiles, setCatalogFiles] = useState([]);
  const [tarifarioFiles, setTarifarioFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);

  const loadDocuments = async () => {
    setLoadingFiles(true);
    try {
      // List catalogs
      const { data: catData, error: catErr } = await supabase.storage
        .from("Catalogos")
        .list("", { sortBy: { column: "name", order: "asc" } });

      if (!catErr && catData) {
        const urls = catData
          .filter(f => f.name !== ".emptyFolderPlaceholder")
          .map(f => {
            const { data } = supabase.storage.from("Catalogos").getPublicUrl(f.name);
            return { name: f.name, uri: data.publicUrl, isPdf: f.name.toLowerCase().endsWith(".pdf") };
          });
        setCatalogFiles(urls);
      }

      // List prices
      const { data: tarData, error: tarErr } = await supabase.storage
        .from("Tarifarios")
        .list("", { sortBy: { column: "name", order: "asc" } });

      if (!tarErr && tarData) {
        const urls = tarData
          .filter(f => f.name !== ".emptyFolderPlaceholder")
          .map(f => {
            const { data } = supabase.storage.from("Tarifarios").getPublicUrl(f.name);
            return { name: f.name, uri: data.publicUrl, isPdf: f.name.toLowerCase().endsWith(".pdf") };
          });
        setTarifarioFiles(urls);
      }
    } catch (error) {
      console.error("Error loading files from storage:", error);
    } finally {
      setLoadingFiles(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDocuments();
    }, [])
  );

  const handleDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_PRESS_DELAY = 300; // ms
    if (
      lastTapTimeRef.current &&
      now - lastTapTimeRef.current < DOUBLE_PRESS_DELAY
    ) {
      // Doble toque detectado
      setCatalogos((prev) => !prev);
    } else {
      lastTapTimeRef.current = now;
    }
  };

  useEffect(() => {
    if (catalogoLayout && tarifarioLayout) {
      const targetLayout = catalogos ? tarifarioLayout : catalogoLayout;
      const baseWidth = catalogoLayout.width;
      const scaleFactor = targetLayout.width / baseWidth;

      Animated.spring(slideAnim, {
        toValue: targetLayout.x,
        useNativeDriver: true,
        bounciness: 4,
      }).start();

      Animated.spring(scaleAnim, {
        toValue: scaleFactor,
        useNativeDriver: true,
        bounciness: 8,
      }).start();
    }
  }, [catalogos, catalogoLayout, tarifarioLayout]);

  // Animación para el hint de doble toque
  useFocusEffect(
    useCallback(() => {
      const sequence = Animated.sequence([
        Animated.delay(500),
        Animated.timing(hintAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.delay(800),
        Animated.timing(hintAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]);
      sequence.start();
      return () => sequence.stop();
    }, []),
  );

  const defaultCatalogImages = [
    require("../../assets/Catalogo/Catalogo-01.png"),
    require("../../assets/Catalogo/Catalogo-02.png"),
    require("../../assets/Catalogo/Catalogo-03.png"),
    require("../../assets/Catalogo/Catalogo-04.png"),
    require("../../assets/Catalogo/Catalogo-05.png"),
    require("../../assets/Catalogo/Catalogo-06.png"),
    require("../../assets/Catalogo/Catalogo-07.png"),
    require("../../assets/Catalogo/Catalogo-08.png"),
    require("../../assets/Catalogo/Catalogo-09.png"),
    require("../../assets/Catalogo/Catalogo-10.png"),
    require("../../assets/Catalogo/Catalogo-11.png"),
    require("../../assets/Catalogo/Catalogo-12.png"),
    require("../../assets/Catalogo/Catalogo-13.png"),
    require("../../assets/Catalogo/Catalogo-14.png"),
    require("../../assets/Catalogo/Catalogo-15.png"),
    require("../../assets/Catalogo/Catalogo-16.png"),
  ];

  const defaultTarifarioImages = [
    require("../../assets/Tarifario/Tarifario-1.png"),
    require("../../assets/Tarifario/Tarifario-2.png"),
    require("../../assets/Tarifario/Tarifario-3.png"),
    require("../../assets/Tarifario/Tarifario-4.png"),
    require("../../assets/Tarifario/Tarifario-5.png"),
    require("../../assets/Tarifario/Tarifario-6.png"),
    require("../../assets/Tarifario/Tarifario-7.png"),
  ];

  const imagesToShow = catalogos
    ? (tarifarioFiles.length > 0 ? tarifarioFiles : defaultTarifarioImages)
    : (catalogFiles.length > 0 ? catalogFiles : defaultCatalogImages);

  return (
    <View className="flex-1 bg-gradient-to-b from-slate-100 to-slate-50">
      {/* Header mejorado con cards separadas */}
      <View className="p-4 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <View className="flex-row gap-3 justify-center">
          {/* Botón Catálogo */}
          <Pressable
            onPress={() => setCatalogos(false)}
            style={{
              flex: 1,
              maxWidth: 180,
            }}
            android_ripple={{
              color: !catalogos
                ? "rgba(255,255,255,0.3)"
                : "rgba(111,9,234,0.1)",
              borderless: false,
              radius: 16,
            }}
          >
            {({ pressed }) => (
              <View
                style={{
                  backgroundColor: !catalogos ? "#6F09EA" : "white",
                  borderRadius: 16,
                  padding: 16,
                  shadowColor: !catalogos ? "#6F09EA" : "#000",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: !catalogos ? 0.3 : 0.1,
                  shadowRadius: !catalogos ? 12 : 4,
                  elevation: !catalogos ? 8 : 2,
                  borderWidth: !catalogos ? 0 : 2,
                  borderColor: !catalogos ? "transparent" : "#e2e8f0",
                  transform: [{ scale: !catalogos ? 1.02 : 1 }],
                  opacity: pressed ? 0.7 : 1,
                }}
              >
                <View className="items-center gap-2">
                  <View
                    style={{
                      backgroundColor: !catalogos
                        ? "rgba(255,255,255,0.2)"
                        : "#f1f5f9",
                      borderRadius: 12,
                      padding: 8,
                    }}
                  >
                    <Svg
                      height="28"
                      viewBox="0 -960 960 960"
                      width="28"
                      fill={!catalogos ? "#ffffff" : "#6F09EA"}
                    >
                      <Path d="M560-564v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-600q-38 0-73 9.5T560-564Zm0 220v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-380q-38 0-73 9t-67 27Zm0-110v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-490q-38 0-73 9.5T560-454ZM260-320q47 0 91.5 10.5T440-278v-394q-41-24-87-36t-93-12q-36 0-71.5 7T120-692v396q35-12 69.5-18t70.5-6Zm260 42q44-21 88.5-31.5T700-320q36 0 70.5 6t69.5 18v-396q-33-14-68.5-21t-71.5-7q-47 0-93 12t-87 36v394Zm-40 118q-48-38-104-59t-116-21q-42 0-82.5 11T100-198q-21 11-40.5-1T40-234v-482q0-11 5.5-21T62-752q46-24 96-36t102-12q58 0 113.5 15T480-740q51-30 106.5-45T700-800q52 0 102 12t96 36q11 5 16.5 15t5.5 21v482q0 23-19.5 35t-40.5 1q-37-20-77.5-31T700-240q-60 0-116 21t-104 59ZM280-494Z" />
                    </Svg>
                  </View>
                  <Text
                    style={{
                      color: !catalogos ? "#ffffff" : "#475569",
                      fontSize: 15,
                      fontWeight: "700",
                      letterSpacing: 0.5,
                    }}
                  >
                    CATÁLOGO
                  </Text>
                  {!catalogos && (
                    <View
                      style={{
                        width: 40,
                        height: 3,
                        backgroundColor: "white",
                        borderRadius: 2,
                        marginTop: 4,
                      }}
                    />
                  )}
                </View>
              </View>
            )}
          </Pressable>

          {/* Botón Tarifario */}
          <Pressable
            onPress={() => setCatalogos(true)}
            style={{
              flex: 1,
              maxWidth: 180,
            }}
            android_ripple={{
              color: catalogos
                ? "rgba(255,255,255,0.3)"
                : "rgba(111,9,234,0.1)",
              borderless: false,
              radius: 16,
            }}
          >
            {({ pressed }) => (
              <View
                style={{
                  backgroundColor: catalogos ? "#6F09EA" : "white",
                  borderRadius: 16,
                  padding: 16,
                  shadowColor: catalogos ? "#6F09EA" : "#000",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: catalogos ? 0.3 : 0.1,
                  shadowRadius: catalogos ? 12 : 4,
                  elevation: catalogos ? 8 : 2,
                  borderWidth: catalogos ? 0 : 2,
                  borderColor: catalogos ? "transparent" : "#e2e8f0",
                  transform: [{ scale: catalogos ? 1.02 : 1 }],
                  opacity: pressed ? 0.7 : 1,
                }}
              >
                <View className="items-center gap-2">
                  <View
                    style={{
                      backgroundColor: catalogos
                        ? "rgba(255,255,255,0.2)"
                        : "#f1f5f9",
                      borderRadius: 12,
                      padding: 8,
                    }}
                  >
                    <Svg
                      height="28"
                      viewBox="0 -960 960 960"
                      width="28"
                      fill={catalogos ? "#ffffff" : "#6F09EA"}
                    >
                      <Path d="M441-120v-86q-53-12-91.5-46T293-348l74-30q15 48 44.5 73t77.5 25q41 0 69.5-18.5T587-356q0-35-22-55.5T463-458q-86-27-118-64.5T313-614q0-65 42-101t86-41v-84h80v84q50 8 82.5 36.5T651-650l-74 32q-12-32-34-48t-60-16q-44 0-67 19.5T393-614q0 33 30 52t104 40q69 20 104.5 63.5T667-358q0 71-42 108t-104 46v84h-80Z" />
                    </Svg>
                  </View>
                  <Text
                    style={{
                      color: catalogos ? "#ffffff" : "#475569",
                      fontSize: 15,
                      fontWeight: "700",
                      letterSpacing: 0.5,
                    }}
                  >
                    TARIFARIO
                  </Text>
                  {catalogos && (
                    <View
                      style={{
                        width: 40,
                        height: 3,
                        backgroundColor: "white",
                        borderRadius: 2,
                        marginTop: 4,
                      }}
                    />
                  )}
                </View>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      {/* Contenedor de imágenes con efecto libro */}
      <View style={{ flex: 1, padding: isLandscape ? 8 : 16 }}>
        {loadingFiles ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#6F09EA" />
          </View>
        ) : (
          <Tab.Navigator
            key={catalogos ? "tarifario" : "catalogo"}
            tabBarPosition="bottom"
            tabBar={(props) => <MinimalistTabBar {...props} />}
          >
            {imagesToShow.map((imageSource, index) => (
              <Tab.Screen key={index} name={`Página ${index + 1}`}>
                {() => (
                  <Pressable
                    onPress={handleDoubleTap}
                    className="flex-1 items-center justify-center"
                  >
                    <View
                      style={{
                        width: isLandscape ? "98%" : "95%",
                        height: isLandscape ? "98%" : "95%",
                        backgroundColor: "white",
                        borderRadius: 16,
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.15,
                        shadowRadius: 16,
                        elevation: 10,
                        overflow: "hidden",
                        borderWidth: 1,
                        borderColor: "#e2e8f0",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      {typeof imageSource === "object" && imageSource.isPdf ? (
                        <View className="items-center justify-center p-6 flex-col">
                          <Svg height="64" viewBox="0 -960 960 960" width="64" fill="#dc2626" className="mb-4">
                            <Path d="M280-120q-33 0-56.5-23.5T200-200v-560q0-33 23.5-56.5T280-800h400l200 200v480q0 33-23.5 56.5T800-120H280Zm0-80h520v-430H640v-130H280v560Zm120-120h280v-80H400v80Zm0-120h280v-80H400v80Zm0-120h160v-80H400v80ZM280-200v-560 560Z" />
                          </Svg>
                          <Text className="text-slate-800 font-bold text-center text-base mb-1" numberOfLines={2}>
                            {imageSource.name}
                          </Text>
                          <Text className="text-slate-500 text-sm text-center mb-4">
                            Documento PDF
                          </Text>
                          <TouchableOpacity
                            onPress={() => Linking.openURL(imageSource.uri)}
                            className="bg-indigo-600 px-6 py-3 rounded-lg flex-row items-center shadow-md shadow-indigo-600/30"
                          >
                            <Text className="text-white font-bold">Ver Documento PDF</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <Image
                          source={typeof imageSource === "object" ? { uri: imageSource.uri } : imageSource}
                          style={{
                            width: "100%",
                            height: "100%",
                          }}
                          resizeMode="contain"
                        />
                      )}
                    </View>
                  </Pressable>
                )}
              </Tab.Screen>
            ))}
          </Tab.Navigator>
        )}
      </View>

      {/* Hint animado mejorado */}
      <Animated.View
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: [
            { translateX: -120 },
            { translateY: -35 },
            { scale: hintAnim },
          ],
          opacity: hintAnim,
        }}
        className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-4 flex-row items-center gap-x-3 shadow-2xl"
        pointerEvents="none"
      >
        <View className="bg-white/20 rounded-full p-2">
          <Svg height="24" viewBox="0 0 24 24" width="24" fill="white">
            <Path d="M18.5 10.5c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5S17 8.17 17 9s.67 1.5 1.5 1.5zm-5 0c.83 0 1.5-.67 1.5-1.5S14.33 7.5 13.5 7.5 12 8.17 12 9s.67 1.5 1.5 1.5zm-5 0c.83 0 1.5-.67 1.5-1.5S9.33 7.5 8.5 7.5 7 8.17 7 9s.67 1.5 1.5 1.5zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
          </Svg>
        </View>
        <Text className="text-white font-bold text-base">
          Doble toque para cambiar
        </Text>
      </Animated.View>
    </View>
  );
};


export default SeccionCatalogos;
