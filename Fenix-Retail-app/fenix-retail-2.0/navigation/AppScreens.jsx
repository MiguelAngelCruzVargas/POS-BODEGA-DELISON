import React from "react";
import Svg, { Path } from "react-native-svg";
import { createDrawerNavigator } from "@react-navigation/drawer";
import AppHeader from "./AppHeader";
import CustomDrawerContent from "./CustomDrawerContent";

import ScreenInicio from "../components/inicio/ScreenInicio";
import ScreenEstudiantes from "../components/estudiantes/ScreenEstudiantes";
import ScreenAsesores from "../components/asesores/ScreenAsesores";
import ScreenPagos from "../components/pagos/ScreenPagos";
import ScreenFinanzas from "../components/finanzas/ScreenFinanzas";
import ScreenCalendario from "../components/calendario/ScreenCalendario";
import ScreenCursos from "../components/cursos/ScreenCursos";
import ScreenConfiguracion from "../components/configuracion/ScreenConfiguracion";

const Drawer = createDrawerNavigator();

function AppScreens() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        header: (props) => <AppHeader {...props} />, // Nuevo HeaderAdmin
        drawerStyle: {
          backgroundColor: "#ffffff",
          width: 250,
        },
        drawerActiveTintColor: "#6F09EA",
        drawerInactiveTintColor: "#64748b",
        drawerActiveBackgroundColor: "#f5f3ff",
        drawerLabelStyle: {
          fontWeight: "600",
          fontSize: 14,
        },
        drawerItemStyle: {
          borderRadius: 12,
          marginHorizontal: 12,
          marginVertical: 4,
        },
      }}
    >
      <Drawer.Screen
        name="Inicio"
        component={ScreenInicio}
        options={{
          title: "Inicio",
          drawerIcon: ({ color }) => (
            <Svg height="24" viewBox="0 -960 960 960" width="24" fill={color}>
              <Path d="M240-200h120v-240h240v240h120v-360L480-740 240-560v360Zm-80 80v-480l320-240 320 240v480H520v-240h-80v240H160Zm320-350Z" />
            </Svg>
          ),
        }}
      />

      <Drawer.Screen
        name="Estudiantes"
        component={ScreenEstudiantes}
        options={{
          title: "Estudiantes",
          drawerIcon: ({ color }) => (
            <Svg height="24" viewBox="0 -960 960 960" width="24" fill={color}>
              <Path d="M0-240v-63q0-43 44-70t116-27q13 0 25 .5t23 2.5q-14 21-21 44t-7 48v65H0Zm240 0v-65q0-32 17.5-58.5T307-410q32-20 76.5-30t96.5-10q53 0 97.5 10t76.5 30q32 20 49 46.5t17 58.5v65H240Zm540 0v-65q0-26-6.5-49T754-397q11-2 22.5-2.5t23.5-.5q72 0 116 26.5t44 70.5v63H780Zm-455-80h311q-10-20-55.5-35T480-370q-55 0-100.5 15T325-320ZM160-440q-33 0-56.5-23.5T80-520q0-34 23.5-57t56.5-23q34 0 57 23t23 57q0 33-23 56.5T160-440Zm640 0q-33 0-56.5-23.5T720-520q0-34 23.5-57t56.5-23q34 0 57 23t23 57q0 33-23 56.5T800-440Zm-320-40q-50 0-85-35t-35-85q0-51 35-85.5t85-34.5q51 0 85.5 34.5T600-600q0 50-34.5 85T480-480Zm0-80q17 0 28.5-11.5T520-600q0-17-11.5-28.5T480-640q-17 0-28.5 11.5T440-600q0 17 11.5 28.5T480-560Zm1 240Zm-1-280Z" />
            </Svg>
          ),
        }}
      />
      <Drawer.Screen
        name="Asesores"
        component={ScreenAsesores}
        options={{
          title: "Asesores",
          drawerIcon: ({ color }) => (
            <Svg height="24" viewBox="0 -960 960 960" width="24" fill={color}>
              <Path d="M840-120v-640H120v320H40v-320q0-33 23.5-56.5T120-840h720q33 0 56.5 23.5T920-760v560q0 33-23.5 56.5T840-120ZM360-400q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm0-80q33 0 56.5-23.5T440-560q0-33-23.5-56.5T360-640q-33 0-56.5 23.5T280-560q0 33 23.5 56.5T360-480ZM40-80v-112q0-34 17.5-62.5T104-298q62-31 126-46.5T360-360q66 0 130 15.5T616-298q29 15 46.5 43.5T680-192v112H40Zm80-80h480v-32q0-11-5.5-20T580-226q-54-27-109-40.5T360-280q-56 0-111 13.5T140-226q-9 5-14.5 14t-5.5 20v32Zm240-400Zm0 400Z" />
            </Svg>
          ),
        }}
      />
      <Drawer.Screen
        name="Pagos"
        component={ScreenPagos}
        options={{
          title: "Pagos",
          drawerIcon: ({ color }) => (
            <Svg height="24" viewBox="0 -960 960 960" width="24" fill={color}>
              <Path d="M560-440q-50 0-85-35t-35-85q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35ZM280-320q-33 0-56.5-23.5T200-400v-320q0-33 23.5-56.5T280-800h560q33 0 56.5 23.5T920-720v320q0 33-23.5 56.5T840-320H280Zm80-80h400q0-33 23.5-56.5T840-480v-160q-33 0-56.5-23.5T760-720H360q0 33-23.5 56.5T280-640v160q33 0 56.5 23.5T360-400Zm440 240H120q-33 0-56.5-23.5T40-240v-440h80v440h680v80ZM280-400v-320 320Z" />
            </Svg>
          ),
        }}
      />
      <Drawer.Screen
        name="Finanzas"
        component={ScreenFinanzas}
        options={{
          title: "Finanzas",
          drawerIcon: ({ color }) => (
            <Svg
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
              fill={color}
            >
              <Path d="M441-120v-86q-53-12-91.5-46T293-348l74-30q15 48 44.5 73t77.5 25q41 0 69.5-18.5T587-356q0-35-22-55.5T463-458q-86-27-118-64.5T313-614q0-65 42-101t86-41v-84h80v84q50 8 82.5 36.5T651-650l-74 32q-12-32-34-48t-60-16q-44 0-67 19.5T393-614q0 33 30 52t104 40q69 20 104.5 63.5T667-358q0 71-42 108t-104 46v84h-80Z" />
            </Svg>
          ),
        }}
      />
      <Drawer.Screen
        name="Calendario"
        component={ScreenCalendario}
        options={{
          title: "Calendario",
          drawerIcon: ({ color }) => (
            <Svg height="24" viewBox="0 -960 960 960" width="24" fill={color}>
              <Path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Zm280 240q-17 0-28.5-11.5T440-440q0-17 11.5-28.5T480-480q17 0 28.5 11.5T520-440q0 17-11.5 28.5T480-400Zm-160 0q-17 0-28.5-11.5T280-440q0-17 11.5-28.5T320-480q17 0 28.5 11.5T360-440q0 17-11.5 28.5T320-400Zm320 0q-17 0-28.5-11.5T600-440q0-17 11.5-28.5T640-480q17 0 28.5 11.5T680-440q0 17-11.5 28.5T640-400ZM480-240q-17 0-28.5-11.5T440-280q0-17 11.5-28.5T480-320q17 0 28.5 11.5T520-280q0 17-11.5 28.5T480-240Zm-160 0q-17 0-28.5-11.5T280-280q0-17 11.5-28.5T320-320q17 0 28.5 11.5T360-280q0 17-11.5 28.5T320-240Zm320 0q-17 0-28.5-11.5T600-280q0-17 11.5-28.5T640-320q17 0 28.5 11.5T680-280q0 17-11.5 28.5T640-240Z" />
            </Svg>
          ),
        }}
      />
      <Drawer.Screen
        name="Cursos"
        component={ScreenCursos}
        options={{
          title: "Cursos",
          drawerIcon: ({ color }) => (
            <Svg height="24" viewBox="0 -960 960 960" width="24" fill={color}>
              <Path d="M480-120 200-272v-240L40-600l440-240 440 240v320h-80v-276l-80 44v240L480-120Zm0-332 274-148-274-148-274 148 274 148Zm0 241 200-108v-151L480-360 280-470v151l200 108Zm0-241Zm0 90Zm0 0Z" />
            </Svg>
          ),
        }}
      />
      <Drawer.Screen
        name="Configuración"
        component={ScreenConfiguracion}
        options={{
          title: "Configuración",
          drawerItemStyle: { display: "none" }, // Ocultar del menú principal
          drawerIcon: ({ color }) => (
            <Svg height="24" viewBox="0 -960 960 960" width="24" fill={color}>
              <Path d="m370-80-16-128q-13-5-24.5-12T307-235l-119 50L78-375l103-78q-1-7-1-13.5v-27q0-6.5 1-13.5L78-585l110-190 119 50q11-8 23-15t24-12l16-128h220l16 128q13 5 24.5 12t22.5 15l119-50 110 190-103 78q1 7 1 13.5v27q0 6.5-2 13.5l103 78-110 190-118-50q-11 8-23 15t-24 12L590-80H370Zm70-80h79l14-106q31-8 57.5-23.5T639-327l99 41 39-68-86-65q5-14 7-29.5t2-31.5q0-16-2-31.5t-7-29.5l86-65-39-68-99 42q-22-23-48.5-38.5T533-694l-13-106h-79l-14 106q-31 8-57.5 23.5T321-633l-99-41-39 68 86 64q-5 15-7 30t-2 32q0 16 2 31t7 30l-86 65 39 68 99-42q22 23 48.5 38.5T427-266l13 106Zm42-180q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Zm-2-140Z" />
            </Svg>
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

// Configuración para sidebar

export default AppScreens;
