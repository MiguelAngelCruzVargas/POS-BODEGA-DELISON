import React, { useState, useEffect } from "react";
import Svg, { Path } from "react-native-svg";
import HeaderAdmin from "../components/HeaderAdmin";
import { supabase } from "../lib/supabase";
import { useAuthContext } from "../hooks/use-auth-context";

function AppHeader({ navigation, route }) {
  const { profile, session } = useAuthContext();
  const [avatarUrl, setAvatarUrl] = useState("");

  // Cargar avatar del usuario
  useEffect(() => {
    const loadAvatar = async () => {
      if (!session?.user?.id) {
        setAvatarUrl("");
        return;
      }

      try {
        // Buscar avatar en la carpeta del usuario
        const { data: files } = await supabase.storage
          .from("PPUser")
          .list(session.user.id, {
            limit: 10,
            offset: 0,
          });

        // Buscar archivo que comience con "avatar"
        const avatarFile = files?.find((file) =>
          file.name.startsWith("avatar."),
        );

        if (avatarFile) {
          const {
            data: { publicUrl },
          } = supabase.storage
            .from("PPUser")
            .getPublicUrl(`${session.user.id}/${avatarFile.name}`);

          setAvatarUrl(`${publicUrl}?t=${Date.now()}`);
        } else {
          // Si no hay archivo, limpiar la URL para mostrar iniciales
          setAvatarUrl("");
        }
      } catch (error) {
        console.error("Error loading avatar in header:", error);
        setAvatarUrl("");
      }
    };

    loadAvatar();
  }, [session, profile, route]); // Recargar cuando cambie el perfil o la ruta

  // Títulos de sección según la ruta actual del Drawer
  const routeTitles = {
    Inicio: "Panel Principal",
    Estudiantes: "Lista de Estudiantes",
    Asesores: "Asesores",
    Pagos: "Comprobantes de Pago",
    Finanzas: "Reportes de Pagos",
    Calendario: "Calendario",
    Cursos: "Cursos",
    Configuración: "Configuración de Usuario",
  };
  const currentSectionTitle = routeTitles[route?.name] || route?.name || "";
  return (
    <HeaderAdmin
      logoSource={require("../assets/MQerK_logo.png")}
      onLogoPress={() => navigation?.toggleDrawer?.()}
      showMenuButton={true}
      onMenuPress={() => navigation?.toggleDrawer?.()}
      title="Fenix Retail"
      subtitle={currentSectionTitle}
      adminProfile={{
        name: profile?.full_name || "Usuario",
        email: profile?.email || "",
        role: "Admin",
        lastLogin: new Date().toLocaleString(),
        avatar: avatarUrl || undefined, // Pasar la URL del avatar
      }}
      unreadCount={0}
      notifications={[]}
      onNotificationPress={() => { }}
      onMarkAllAsRead={() => { }}
      onNavigateToSettings={() => navigation?.navigate?.("Configuración")}
      onLogout={() =>
        supabase.auth.signOut().catch((e) => console.error("Sign out error", e))
      }
    />
  );
}




export default AppHeader;
