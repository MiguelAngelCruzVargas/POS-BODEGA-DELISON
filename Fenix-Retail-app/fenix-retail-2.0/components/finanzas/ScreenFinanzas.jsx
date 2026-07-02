import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { Dropdown } from "react-native-element-dropdown";
import Svg, { Path } from "react-native-svg";
import { supabase } from "../../lib/supabase";
import SeccionReportes from "../reportes/SeccionReportes";
import RegistroEgreso from "./RegistroEgreso";
import RegistroIngreso from "./RegistroIngreso";
import TablaEgresos, { CustomFinanzasTabBar } from "./TablaEgresos";
import TablaIngresos from "./TablaIngresos";

const Tab = createMaterialTopTabNavigator();

const ScreenFinanzas = () => {
  const [loading, setLoading] = useState(false);
  const [ingresoRefreshTrigger, setIngresoRefreshTrigger] = useState(0);
  const [egresoRefreshTrigger, setEgresoRefreshTrigger] = useState(0);
  const [selectedIngresoDateFilter, setSelectedIngresoDateFilter] =
    useState("last_month");
  const [selectedEgresoDateFilter, setSelectedEgresoDateFilter] =
    useState("last_month");
  const [syncDateFilters, setSyncDateFilters] = useState(false);
  const [availableYears, setAvailableYears] = useState([]);
  const [loadingYears, setLoadingYears] = useState(false);
  const [isIngresoFormVisible, setIsIngresoFormVisible] = useState(false);
  const [editingIngreso, setEditingIngreso] = useState(null);
  const [isEgresoFormVisible, setIsEgresoFormVisible] = useState(false);
  const [editingEgreso, setEditingEgreso] = useState(null);
  const ingresoFormAnimation = useRef(new Animated.Value(0)).current;
  const egresoFormAnimation = useRef(new Animated.Value(0)).current;
  const { height } = useWindowDimensions();

  const fetchAvailableYears = useCallback(async () => {
    setLoadingYears(true);
    try {
      const [{ data: ingresos, error: ingresosError }, { data: egresos, error: egresosError }] =
        await Promise.all([
          supabase.from("ingresos").select("fecha_ingreso"),
          supabase.from("egresos").select("fecha_egreso, estado").eq("estado", "pagado"),
        ]);

      if (ingresosError || egresosError) {
        console.error("Error fetching years:", ingresosError || egresosError);
        return;
      }

      const currentYear = new Date().getFullYear();
      const years = new Set();

      ingresos?.forEach((item) => {
        if (item.fecha_ingreso) years.add(Number(item.fecha_ingreso.split("-")[0]));
      });

      egresos?.forEach((item) => {
        if (item.fecha_egreso) years.add(Number(item.fecha_egreso.split("-")[0]));
      });

      const sorted = [...years].sort((a, b) => b - a);
      const future = sorted
        .filter((year) => year > currentYear)
        .map((year) => ({ label: String(year), value: `year-${year}` }));
      const current = years.has(currentYear)
        ? [{ label: "Este ano", value: `year-${currentYear}` }]
        : [];
      const past = sorted
        .filter((year) => year < currentYear)
        .map((year) => ({ label: String(year), value: `year-${year}` }));

      setAvailableYears([...future, ...current, ...past]);
    } catch (error) {
      console.error("Error fetching available years:", error);
    } finally {
      setLoadingYears(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAvailableYears();
    }, [fetchAvailableYears]),
  );

  const dateFilterOptions = [
    { label: "Ultimo mes", value: "last_month" },
    { label: "Ultimos 3 meses", value: "3_months_ago" },
    ...availableYears,
  ];

  const formContainerStyle = (animation) => ({
    transform: [
      {
        translateY: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [height, 0],
        }),
      },
    ],
  });

  const closeIngresoForm = () => {
    Animated.timing(ingresoFormAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsIngresoFormVisible(false);
      setEditingIngreso(null);
      setIngresoRefreshTrigger((current) => current + 1);
    });
  };

  const closeEgresoForm = () => {
    Animated.timing(egresoFormAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsEgresoFormVisible(false);
      setEditingEgreso(null);
      setEgresoRefreshTrigger((current) => current + 1);
    });
  };

  const openIngresoForm = (ingreso = null) => {
    setEditingIngreso(ingreso);
    setIsIngresoFormVisible(true);
    Animated.timing(ingresoFormAnimation, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const openEgresoForm = (egreso = null) => {
    setEditingEgreso(egreso);
    setIsEgresoFormVisible(true);
    Animated.timing(egresoFormAnimation, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const isAnyFormVisible = isIngresoFormVisible || isEgresoFormVisible;

  return (
    <Tab.Navigator
      initialRouteName="Ingresos"
      tabBarPosition="top"
      tabBar={(props) => (
        <CustomFinanzasTabBar
          {...props}
          screenProps={{
            syncDateFilters,
            setSyncDateFilters,
            selectedIngresoDateFilter,
            setSelectedEgresoDateFilter,
          }}
        />
      )}
      screenOptions={{ swipeEnabled: !isAnyFormVisible }}
      screenListeners={{ focus: fetchAvailableYears }}
    >
      <Tab.Screen name="Ingresos">
        {() => (
          <View className="flex-1 bg-slate-50 p-4 relative">
            {loading && (
              <View className="absolute inset-0 bg-white/70 justify-center items-center z-10">
                <ActivityIndicator size="large" color="#6F09EA" />
                <Text className="mt-2 text-slate-600">Cargando ingresos...</Text>
              </View>
            )}

            <View
              className="flex-row justify-between items-center mb-4"
              style={{ opacity: isAnyFormVisible ? 0.5 : 1 }}
              pointerEvents={isAnyFormVisible ? "none" : "auto"}
            >
              <View className="w-60">
                <Dropdown
                  style={[styles.dropdown, loadingYears && { opacity: 0.5 }]}
                  data={dateFilterOptions}
                  labelField="label"
                  valueField="value"
                  placeholder={loadingYears ? "Cargando..." : "Seleccionar filtro"}
                  value={selectedIngresoDateFilter}
                  onChange={(item) => {
                    setSelectedIngresoDateFilter(item.value);
                    if (syncDateFilters) setSelectedEgresoDateFilter(item.value);
                  }}
                  disable={loadingYears}
                />
              </View>

              <TouchableOpacity
                onPress={() => openIngresoForm()}
                className="bg-indigo-600 p-2 rounded-full shadow-md shadow-indigo-600/30 flex-row items-center px-4"
              >
                <Svg height="18" viewBox="0 -960 960 960" width="18" fill="#ffffff">
                  <Path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
                </Svg>
                <Text className="text-white font-bold ml-2">Agregar Ingreso</Text>
              </TouchableOpacity>
            </View>

            <TablaIngresos
              onEdit={openIngresoForm}
              refreshTrigger={ingresoRefreshTrigger}
              dateFilter={selectedIngresoDateFilter}
            />

            {isIngresoFormVisible && (
              <Animated.View
                style={[StyleSheet.absoluteFill, formContainerStyle(ingresoFormAnimation)]}
                className="absolute inset-0 z-10 bg-slate-50"
              >
                <RegistroIngreso
                  key={editingIngreso ? `edit-${editingIngreso.id}` : "new"}
                  ingresoToEdit={editingIngreso}
                  onFormClose={closeIngresoForm}
                />
              </Animated.View>
            )}
          </View>
        )}
      </Tab.Screen>

      <Tab.Screen name="Egresos">
        {() => (
          <View className="flex-1 bg-slate-50 p-4 relative">
            {loading && (
              <View className="absolute inset-0 bg-white/70 justify-center items-center z-10">
                <ActivityIndicator size="large" color="#6F09EA" />
                <Text className="mt-2 text-slate-600">Cargando egresos...</Text>
              </View>
            )}

            <View
              className="flex-row justify-between items-center mb-4"
              style={{ opacity: isAnyFormVisible ? 0.5 : 1 }}
              pointerEvents={isAnyFormVisible ? "none" : "auto"}
            >
              <View className="w-60">
                <Dropdown
                  style={[styles.dropdown, loadingYears && { opacity: 0.5 }]}
                  data={dateFilterOptions}
                  labelField="label"
                  valueField="value"
                  placeholder={loadingYears ? "Cargando..." : "Seleccionar filtro"}
                  value={selectedEgresoDateFilter}
                  onChange={(item) => {
                    setSelectedEgresoDateFilter(item.value);
                    if (syncDateFilters) setSelectedIngresoDateFilter(item.value);
                  }}
                  disable={loadingYears}
                />
              </View>

              <TouchableOpacity
                onPress={() => openEgresoForm()}
                className="bg-red-600 p-2 rounded-full shadow-md shadow-red-600/30 flex-row items-center px-4"
              >
                <Svg height="18" viewBox="0 -960 960 960" width="18" fill="#ffffff">
                  <Path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
                </Svg>
                <Text className="text-white font-bold ml-2">Agregar Egreso</Text>
              </TouchableOpacity>
            </View>

            <TablaEgresos
              onEdit={openEgresoForm}
              refreshTrigger={egresoRefreshTrigger}
              dateFilter={selectedEgresoDateFilter}
            />

            {isEgresoFormVisible && (
              <Animated.View
                style={[StyleSheet.absoluteFill, formContainerStyle(egresoFormAnimation)]}
                className="absolute inset-0 z-10 bg-slate-50"
              >
                <RegistroEgreso
                  key={editingEgreso ? `edit-${editingEgreso.id}` : "new"}
                  egresoToEdit={editingEgreso}
                  onFormClose={closeEgresoForm}
                />
              </Animated.View>
            )}
          </View>
        )}
      </Tab.Screen>

      <Tab.Screen name="Reportes">{() => <SeccionReportes />}</Tab.Screen>
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    height: 42,
    backgroundColor: "white",
    borderColor: "#d1d5db",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
});

export default ScreenFinanzas;
