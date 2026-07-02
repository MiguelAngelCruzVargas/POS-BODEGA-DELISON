import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useFocusEffect } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import {
  APP_SETTING_KEYS,
  DEFAULT_BANK_DETAILS,
  DEFAULT_PAYMENT_CONTENT,
  loadAppSetting,
} from "../../lib/appSettings";
import PagoTarjetaStripe from "./PagoTarjetaStripe";

const Tab = createMaterialTopTabNavigator();

const ScreenPagos = ({ navigation }) => {
  const [copied, setCopied] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [bankDetails, setBankDetails] = useState(DEFAULT_BANK_DETAILS);
  const [content, setContent] = useState(DEFAULT_PAYMENT_CONTENT);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const loadSettings = useCallback(async () => {
    try {
      const [loadedBankDetails, loadedContent] = await Promise.all([
        loadAppSetting(APP_SETTING_KEYS.bankDetails, DEFAULT_BANK_DETAILS),
        loadAppSetting(APP_SETTING_KEYS.paymentContent, DEFAULT_PAYMENT_CONTENT),
      ]);

      setBankDetails(loadedBankDetails);
      setContent(loadedContent);
    } catch (error) {
      console.error("Error loading payment settings:", error);
      setBankDetails(DEFAULT_BANK_DETAILS);
      setContent(DEFAULT_PAYMENT_CONTENT);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [loadSettings]),
  );

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: copied ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [copied, fadeAnim]);

  const copyToClipboard = async (value) => {
    await Clipboard.setStringAsync(String(value || ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const openImagePreview = (imageSource) => {
    setSelectedImage(imageSource);
    setImageModalVisible(true);
  };

  const bankCards = [
    { key: "banco", label: "Banco", value: bankDetails.banco, color: "#3b82f6" },
    {
      key: "beneficiario",
      label: "Beneficiario",
      value: bankDetails.beneficiario,
      color: "#10b981",
    },
    { key: "cuenta", label: "Numero de Cuenta", value: bankDetails.cuenta, color: "#8b5cf6", copyable: true },
    { key: "clabe", label: "CLABE", value: bankDetails.clabe, color: "#f59e0b", copyable: true },
  ];

  return (
    <Tab.Navigator
      initialRouteName="Transferencia SPEI / Deposito"
      tabBarPosition="top"
      screenOptions={{
        tabBarActiveTintColor: "#1f1f1f",
        tabBarInactiveTintColor: "#70757a",
        tabBarItemStyle: { flex: 1 },
        tabBarLabelStyle: {
          fontSize: 14,
          textAlign: "center",
          fontWeight: "bold",
          textTransform: "uppercase",
        },
        tabBarStyle: { backgroundColor: "#f8fafc" },
        tabBarIndicatorStyle: { backgroundColor: "#1f1f1f", height: 2 },
      }}
    >
      <Tab.Screen name="Transferencia SPEI / Deposito">
        {() => (
          <View className="flex-1 bg-slate-50">
            <ScrollView contentContainerStyle={{ padding: 24 }}>
              <View className="bg-blue-600 rounded-3xl p-6 mb-6 shadow-md">
                <Text className="text-white text-2xl font-bold">{content.headerTitle}</Text>
                <Text className="text-white/80 text-sm mt-1">{content.headerSubtitle}</Text>
              </View>

              <View className="flex-row flex-wrap gap-4 mb-6">
                {bankCards.map((card) => (
                  <View
                    key={card.key}
                    style={{ borderTopColor: card.color, minWidth: "48%", flexGrow: 1 }}
                    className="bg-white rounded-2xl p-5 border-t-4 shadow-sm"
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-slate-500 text-xs font-semibold uppercase">
                        {card.label}
                      </Text>
                      {card.copyable && (
                        <TouchableOpacity onPress={() => copyToClipboard(card.value)}>
                          <Svg height="18" viewBox="0 -960 960 960" width="18" fill="#6b7280">
                            <Path d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Z" />
                          </Svg>
                        </TouchableOpacity>
                      )}
                    </View>
                    <Text className="text-slate-800 text-xl font-bold">{card.value || "-"}</Text>
                  </View>
                ))}
              </View>

              <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
                <Text className="text-slate-800 text-xl font-bold mb-4">{content.instructionsTitle}</Text>
                <View className="gap-3">
                  {content.instructions.map((instruction, index) => (
                    <View key={`${instruction}-${index}`} className="flex-row items-start gap-3 bg-blue-50 p-4 rounded-xl">
                      <View className="bg-blue-600 rounded-full w-8 h-8 items-center justify-center">
                        <Text className="text-white font-bold">{index + 1}</Text>
                      </View>
                      <Text className="text-slate-700 flex-1">{instruction}</Text>
                    </View>
                  ))}
                </View>

                <Pressable
                  onPress={() => navigation.navigate("Inicio", { screen: "Venta" })}
                  className="bg-blue-600 rounded-xl p-4 mt-5"
                >
                  <Text className="text-white text-center font-bold">Registrar Venta</Text>
                </Pressable>
              </View>

              <View className="flex-row flex-wrap gap-4 mb-6">
                <InfoCard title={content.locationTitle} accent="#ef4444" lines={content.locationLines} />
                <InfoCard
                  title={content.scheduleTitle}
                  accent="#10b981"
                  lines={[content.scheduleDays, content.scheduleHours]}
                />
                <InfoCard title={content.contactTitle} accent="#3b82f6" lines={[content.contactPhone]} />
              </View>

              <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
                <Text className="text-slate-800 text-xl font-bold">{content.documentsTitle}</Text>
                <Text className="text-slate-500 text-sm mb-4">{content.documentsSubtitle}</Text>
                <View className="gap-3">
                  {content.documents.map((document, index) => (
                    <View key={`${document}-${index}`} className="flex-row items-start gap-3 bg-slate-50 p-4 rounded-xl">
                      <View className="bg-green-500 rounded-full p-1 mt-0.5">
                        <Svg height="16" viewBox="0 -960 960 960" width="16" fill="white">
                          <Path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z" />
                        </Svg>
                      </View>
                      <Text className="text-slate-700 flex-1">{document}</Text>
                    </View>
                  ))}
                </View>
                <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
                  <Text className="text-blue-700 text-sm font-medium">{content.supportBanner}</Text>
                </View>
              </View>

              <View>
                <Text className="text-slate-800 text-xl font-bold">{content.routeTitle}</Text>
                <Text className="text-slate-500 text-sm mb-4">{content.routeSubtitle}</Text>
                <View className="flex-row gap-4">
                  <ImageCard
                    title={content.mapTitle}
                    imageSource={require("../../assets/Ubicacion/Localizacion-MQerKAcademy.jpg")}
                    onPress={openImagePreview}
                  />
                  <ImageCard
                    title={content.referenceTitle}
                    imageSource={require("../../assets/Ubicacion/Foto-Referencia_MQerKAcademy.jpeg")}
                    onPress={openImagePreview}
                  />
                </View>
              </View>
            </ScrollView>

            <Animated.View
              style={{ opacity: fadeAnim }}
              className="absolute bottom-10 self-center bg-emerald-500 px-5 py-3 rounded-xl"
            >
              <Text className="text-white font-bold">Dato copiado</Text>
            </Animated.View>

            <Modal
              visible={imageModalVisible}
              transparent
              animationType="fade"
              onRequestClose={() => setImageModalVisible(false)}
            >
              <Pressable
                className="flex-1 bg-black/90 items-center justify-center"
                onPress={() => setImageModalVisible(false)}
              >
                {selectedImage && (
                  <Image source={selectedImage} className="w-11/12 h-5/6" resizeMode="contain" />
                )}
              </Pressable>
            </Modal>
          </View>
        )}
      </Tab.Screen>

      <Tab.Screen name="Tarjeta de credito / debito">
        {() => <PagoTarjetaStripe />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

const InfoCard = ({ title, accent, lines }) => (
  <View
    style={{ borderLeftColor: accent, minWidth: "30%", flexGrow: 1 }}
    className="bg-white rounded-2xl p-5 border-l-4 shadow-sm"
  >
    <Text className="text-slate-800 text-lg font-bold mb-2">{title}</Text>
    {lines.filter(Boolean).map((line, index) => (
      <Text key={`${title}-${index}`} className="text-slate-600 text-base">
        {line}
      </Text>
    ))}
  </View>
);

const ImageCard = ({ title, imageSource, onPress }) => (
  <Pressable
    onPress={() => onPress(imageSource)}
    className="flex-1 bg-white rounded-2xl p-3 shadow-sm"
  >
    <Text className="text-slate-800 font-bold mb-3">{title}</Text>
    <Image source={imageSource} style={{ width: "100%", height: 260 }} resizeMode="cover" />
  </Pressable>
);

export default ScreenPagos;
