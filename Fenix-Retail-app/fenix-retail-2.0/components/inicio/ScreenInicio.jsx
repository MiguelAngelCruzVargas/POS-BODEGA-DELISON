import React, { useState } from "react";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import SeccionVentas from "../ventas/SeccionVentas";
import SeccionReportes from "../reportes/SeccionReportes";
import SeccionCatalogos from "./SeccionCatalogos";

const Tab = createMaterialTopTabNavigator();

const ScreenInicio = () => {
  const [catalogos, setCatalogos] = useState(false);
  const [isVentaFormOpen, setVentaFormOpen] = useState(false);
  return (
    <Tab.Navigator
      initialRouteName="Venta"
      tabBarPosition="top"
      screenOptions={{
        tabBarActiveTintColor: "#1f1f1f",
        tabBarInactiveTintColor: "#70757a",

        swipeEnabled: !isVentaFormOpen, // Deshabilita el swipe si el formulario está abierto
        tabBarItemStyle: { width: "auto", paddingHorizontal: 5 },
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: "bold",
          textTransform: "uppercase",
        },
        tabBarStyle: { backgroundColor: "#f8fafc" },
        tabBarIndicatorStyle: { backgroundColor: "#1f1f1f", height: 2 },
      }}
    >
      <Tab.Screen name="Venta">
        {(props) => (
          <SeccionVentas {...props} onFormToggle={setVentaFormOpen} />
        )}
      </Tab.Screen>
      <Tab.Screen name="Reporte" component={SeccionReportes} />
      <Tab.Screen name="Catálogos">
        {() => (
          <SeccionCatalogos catalogos={catalogos} setCatalogos={setCatalogos} />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};


export default ScreenInicio;
