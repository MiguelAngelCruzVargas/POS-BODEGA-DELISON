import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
  Modal,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { decode } from "base64-arraybuffer";
import { supabase } from "../../lib/supabase";
import { useAuthContext } from "../../hooks/use-auth-context";
import Svg, { Path } from "react-native-svg";
import {
  APP_SETTING_KEYS,
  DEFAULT_BANK_DETAILS,
  DEFAULT_PAYMENT_CONTENT,
  loadAppSetting,
  saveAppSetting,
} from "../../lib/appSettings";

export default function ScreenConfiguracion() {
  const { session, profile, refreshProfile } = useAuthContext();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

  // Estados del formulario
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [bankBanco, setBankBanco] = useState("");
  const [bankBeneficiario, setBankBeneficiario] = useState("");
  const [bankCuenta, setBankCuenta] = useState("");
  const [bankClabe, setBankClabe] = useState("");
  const [loadingBank, setLoadingBank] = useState(false);
  const [paymentContent, setPaymentContent] = useState(DEFAULT_PAYMENT_CONTENT);
  const [loadingPaymentContent, setLoadingPaymentContent] = useState(false);

  const [catalogFiles, setCatalogFiles] = useState([]);
  const [tarifarioFiles, setTarifarioFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);

  const loadBankSettings = async () => {
    try {
      const settings = await loadAppSetting(
        APP_SETTING_KEYS.bankDetails,
        DEFAULT_BANK_DETAILS,
      );
      setBankBanco(settings.banco || "");
      setBankBeneficiario(settings.beneficiario || "");
      setBankCuenta(settings.cuenta || "");
      setBankClabe(settings.clabe || "");
    } catch (err) {
      console.error("Error loading bank settings:", err);
    }
  };

  const loadPaymentContentSettings = async () => {
    try {
      const settings = await loadAppSetting(
        APP_SETTING_KEYS.paymentContent,
        DEFAULT_PAYMENT_CONTENT,
      );
      setPaymentContent(settings);
    } catch (err) {
      console.error("Error loading payment content settings:", err);
    }
  };

  const saveBankSettings = async () => {
    setLoadingBank(true);
    try {
      await saveAppSetting(APP_SETTING_KEYS.bankDetails, {
        banco: bankBanco,
        beneficiario: bankBeneficiario,
        cuenta: bankCuenta,
        clabe: bankClabe,
      });
      Alert.alert("Éxito", "Datos bancarios actualizados correctamente");
    } catch (err) {
      console.error("Error saving bank settings:", err);
      Alert.alert("Error", "No se pudieron guardar los datos bancarios");
    } finally {
      setLoadingBank(false);
    }
  };

  const updatePaymentContentField = (field, value) => {
    setPaymentContent((current) => ({ ...current, [field]: value }));
  };

  const updatePaymentContentArrayField = (field, index, value) => {
    setPaymentContent((current) => {
      const nextValues = [...(current[field] || [])];
      nextValues[index] = value;
      return { ...current, [field]: nextValues };
    });
  };

  const savePaymentContentSettings = async () => {
    setLoadingPaymentContent(true);
    try {
      await saveAppSetting(APP_SETTING_KEYS.paymentContent, paymentContent);
      Alert.alert("Éxito", "Contenido de pagos actualizado correctamente");
    } catch (err) {
      console.error("Error saving payment content settings:", err);
      Alert.alert("Error", "No se pudo guardar el contenido de pagos");
    } finally {
      setLoadingPaymentContent(false);
    }
  };

  const loadFilesFromBucket = async () => {
    setLoadingFiles(true);
    try {
      // List catalogs
      const { data: catData, error: catErr } = await supabase.storage
        .from("Catalogos")
        .list("");
      
      if (!catErr && catData) {
        setCatalogFiles(catData.filter(f => f.name !== ".emptyFolderPlaceholder"));
      }

      // List prices
      const { data: tarData, error: tarErr } = await supabase.storage
        .from("Tarifarios")
        .list("");
      
      if (!tarErr && tarData) {
        setTarifarioFiles(tarData.filter(f => f.name !== ".emptyFolderPlaceholder"));
      }
    } catch (err) {
      console.error("Error listing storage files:", err);
    } finally {
      setLoadingFiles(false);
    }
  };

  const uploadFileToBucket = async (bucketName) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
      });

      if (!result.canceled && result.assets[0]) {
        setLoadingFiles(true);
        const asset = result.assets[0];
        
        // Clean filename to be safe
        const cleanName = asset.name.replace(/[^a-zA-Z0-9.-]/g, "_");

        let fileData;
        if (Platform.OS === 'web') {
          const response = await fetch(asset.uri);
          const blob = await response.blob();
          const arrayBuffer = await blob.arrayBuffer();
          fileData = arrayBuffer;
        } else {
          const base64 = await FileSystem.readAsStringAsync(asset.uri, {
            encoding: FileSystem.EncodingType.Base64,
          });
          fileData = decode(base64);
        }

        const { error } = await supabase.storage
          .from(bucketName)
          .upload(cleanName, fileData, {
            contentType: asset.mimeType || "application/octet-stream",
            upsert: true,
          });

        if (error) throw error;
        
        Alert.alert("Éxito", "Archivo subido correctamente");
        await loadFilesFromBucket();
      }
    } catch (err) {
      console.error("Error uploading file:", err);
      Alert.alert("Error", `No se pudo subir el archivo: ${err.message}`);
    } finally {
      setLoadingFiles(false);
    }
  };

  const deleteFileFromBucket = async (bucketName, fileName) => {
    Alert.alert(
      "Confirmar eliminación",
      `¿Estás seguro de que quieres eliminar "${fileName}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            setLoadingFiles(true);
            try {
              const { error } = await supabase.storage
                .from(bucketName)
                .remove([fileName]);

              if (error) throw error;

              Alert.alert("Éxito", "Archivo eliminado correctamente");
              await loadFilesFromBucket();
            } catch (err) {
              console.error("Error deleting file:", err);
              Alert.alert("Error", "No se pudo eliminar el archivo");
            } finally {
              setLoadingFiles(false);
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");

      // Si tenemos avatar_url en el perfil, la usamos. Si no, buscamos el archivo en el bucket
      if (profile.avatar_url) {
        setAvatarUrl(profile.avatar_url);
      } else if (session?.user?.id) {
        loadAvatarFromStorage();
      }
    }
    if (session?.user) {
      setEmail(session.user.email || "");
      loadBankSettings();
      loadPaymentContentSettings();
      loadFilesFromBucket();
    }
  }, [profile, session]);

  const loadAvatarFromStorage = async () => {
    if (!session?.user?.id) return;

    try {
      console.log("🔍 Buscando avatar para usuario:", session.user.id);

      // Intentar buscar en la carpeta del usuario
      let { data, error } = await supabase.storage
        .from("PPUser")
        .list(session.user.id, {
          limit: 10,
          offset: 0,
        });

      console.log("📁 Archivos en carpeta usuario:", data);

      // Si no hay archivos en la carpeta del usuario, intentar en la raíz
      if (!data || data.length === 0) {
        console.log("🔍 Buscando en raíz del bucket...");
        const rootResult = await supabase.storage.from("PPUser").list("", {
          limit: 50,
          offset: 0,
        });

        console.log("📁 Archivos en raíz:", rootResult.data);
        data = rootResult.data;
        error = rootResult.error;
      }

      console.log("❌ Error al listar:", error);

      if (error) {
        console.error("Error listing files:", error);
        return;
      }

      // Buscar archivo que comience con "avatar" o que contenga el ID del usuario
      const avatarFile = data?.find(
        (file) =>
          file.name.startsWith("avatar.") ||
          file.name.includes(session.user.id),
      );

      console.log("🖼️ Archivo de avatar encontrado:", avatarFile);

      if (avatarFile) {
        // Determinar la ruta correcta
        const filePath = avatarFile.name.includes("/")
          ? avatarFile.name
          : `${session.user.id}/${avatarFile.name}`;

        const {
          data: { publicUrl },
        } = supabase.storage.from("PPUser").getPublicUrl(filePath);

        console.log("🔗 URL pública generada:", publicUrl);

        // Añadimos timestamp para evitar caché
        setAvatarUrl(`${publicUrl}?t=${Date.now()}`);
      } else {
        console.log("⚠️ No se encontró archivo de avatar");
        console.log(
          "💡 Archivos disponibles:",
          data?.map((f) => f.name),
        );
      }
    } catch (error) {
      console.error("Error loading avatar:", error);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permiso denegado",
        "Necesitamos permiso para acceder a tus fotos.",
      );
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        // Mostrar previsualización inmediata de la imagen local
        setAvatarUrl(result.assets[0].uri);
        // Luego subir la imagen
        await uploadAvatar(result.assets[0]);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert(
        "Error",
        `No se pudo seleccionar la imagen: ${error.message}`,
      );
    }
  };
  const uploadAvatar = async (asset) => {
    if (!session?.user?.id) {
      Alert.alert("Error", "No se pudo obtener la información del usuario");
      return;
    }

    try {
      setUploading(true);

      if (!asset.base64) {
        throw new Error("No se pudo obtener el contenido de la imagen");
      }

      const fileExt = asset.uri.split(".").pop()?.toLowerCase() || "jpg";
      // Usamos un nombre fijo para no necesitar guardar la URL en la BD
      const fileName = `avatar.${fileExt}`;
      const filePath = `${session.user.id}/${fileName}`;

      console.log("📤 Subiendo avatar:");
      console.log("  - Extensión:", fileExt);
      console.log("  - Nombre archivo:", fileName);
      console.log("  - Ruta completa:", filePath);

      // Convertir base64 a ArrayBuffer
      const fileData = decode(asset.base64);

      // Subir a Supabase Storage (sobrescribiendo si existe)
      const { error: uploadError } = await supabase.storage
        .from("PPUser")
        .upload(filePath, fileData, {
          contentType: `image/${fileExt}`,
          upsert: true,
        });

      if (uploadError) {
        console.error("❌ Error al subir:", uploadError);
        throw uploadError;
      }

      console.log("✅ Avatar subido exitosamente");

      // Actualizar el campo updated_at en profiles para forzar recarga en AppHeader
      await supabase
        .from("profiles")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", session.user.id);

      // Recargar el avatar desde el storage para obtener la URL correcta
      await loadAvatarFromStorage();

      await refreshProfile();
      Alert.alert("Éxito", "Foto de perfil actualizada correctamente");
    } catch (error) {
      console.error("Error uploading avatar:", error);
      Alert.alert(
        "Error",
        `No se pudo subir la foto de perfil: ${error.message}`,
      );
    } finally {
      setUploading(false);
    }
  };

  const updateProfile = async () => {
    if (!session?.user?.id) {
      Alert.alert("Error", "No se pudo obtener la información del usuario");
      return;
    }

    try {
      setLoading(true);

      // Actualizar nombre en profiles
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ full_name: fullName })
        .eq("id", session.user.id);

      if (profileError) throw profileError;

      await refreshProfile();
      Alert.alert("Éxito", "Perfil actualizado correctamente");
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "No se pudo actualizar el perfil");
    } finally {
      setLoading(false);
    }
  };

  const deleteAvatar = async () => {
    Alert.alert(
      "Eliminar foto de perfil",
      "¿Estás seguro de que quieres eliminar tu foto de perfil?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              setUploading(true);

              // Buscar y eliminar el archivo del bucket
              const { data: files } = await supabase.storage
                .from("PPUser")
                .list(session.user.id);

              const avatarFile = files?.find((file) =>
                file.name.startsWith("avatar."),
              );

              if (avatarFile) {
                const { error } = await supabase.storage
                  .from("PPUser")
                  .remove([`${session.user.id}/${avatarFile.name}`]);

                if (error) throw error;
              }

              // Actualizar el campo updated_at en profiles para forzar recarga en AppHeader
              await supabase
                .from("profiles")
                .update({ updated_at: new Date().toISOString() })
                .eq("id", session.user.id);

              setAvatarUrl("");
              await refreshProfile();
              Alert.alert("Éxito", "Foto de perfil eliminada correctamente");
            } catch (error) {
              console.error("Error deleting avatar:", error);
              Alert.alert("Error", "No se pudo eliminar la foto de perfil");
            } finally {
              setUploading(false);
            }
          },
        },
      ],
    );
  };

  const getInitials = (name) => {
    if (!name) return "??";
    const parts = name.trim().split(" ");
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const updateEmail = async () => {
    try {
      setLoading(true);

      const { error } = await supabase.auth.updateUser({ email });

      if (error) throw error;

      Alert.alert(
        "Éxito",
        "Se ha enviado un correo de confirmación a tu nueva dirección de email",
      );
    } catch (error) {
      console.error("Error updating email:", error);
      Alert.alert("Error", "No se pudo actualizar el correo electrónico");
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Error", "La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setNewPassword("");
      setConfirmPassword("");
      Alert.alert("Éxito", "Contraseña actualizada correctamente");
    } catch (error) {
      console.error("Error updating password:", error);
      Alert.alert("Error", "No se pudo actualizar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  // Mostrar indicador de carga si no hay sesión
  if (!session) {
    return (
      <View className="flex-1 bg-slate-50 justify-center items-center">
        <ActivityIndicator size="large" color="#6366f1" />
        <Text className="text-slate-600 mt-4">Cargando configuración...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <ScrollView
        className="flex-1 bg-slate-50"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="p-6">
          {/* Sección de foto de perfil */}
          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Foto de Perfil
            </Text>

            <View className="items-center">
              <TouchableOpacity
                onPress={() => avatarUrl && setIsPreviewVisible(true)}
                activeOpacity={avatarUrl ? 0.7 : 1}
              >
                <View className="relative">
                  {avatarUrl ? (
                    <Image
                      source={{ uri: avatarUrl }}
                      className="w-32 h-32 rounded-full border-4 border-indigo-500"
                    />
                  ) : (
                    <View className="w-32 h-32 rounded-full bg-indigo-500 items-center justify-center border-4 border-indigo-500">
                      <Text className="text-white text-4xl font-bold">
                        {getInitials(fullName)}
                      </Text>
                    </View>
                  )}

                  {uploading && (
                    <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                      <ActivityIndicator size="large" color="#ffffff" />
                    </View>
                  )}
                </View>
              </TouchableOpacity>

              <View className="flex-row gap-3 mt-4">
                <TouchableOpacity
                  onPress={pickImage}
                  disabled={uploading}
                  className="bg-indigo-600 px-6 py-3 rounded-lg shadow-md shadow-indigo-600/30"
                >
                  <Text className="text-white font-bold">
                    {uploading
                      ? "Subiendo..."
                      : avatarUrl
                        ? "Cambiar Foto"
                        : "Subir Foto"}
                  </Text>
                </TouchableOpacity>

                {avatarUrl && !uploading && (
                  <TouchableOpacity
                    onPress={deleteAvatar}
                    className="bg-red-600 px-6 py-3 rounded-lg shadow-md shadow-red-600/30"
                  >
                    <Text className="text-white font-bold">Eliminar</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Modal de previsualización */}
            <Modal
              visible={isPreviewVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setIsPreviewVisible(false)}
            >
              <TouchableOpacity
                activeOpacity={1}
                onPress={() => setIsPreviewVisible(false)}
                className="flex-1 bg-black/90 justify-center items-center"
              >
                <Image
                  source={{ uri: avatarUrl }}
                  className="w-11/12 h-96 rounded-2xl"
                  resizeMode="contain"
                />
                <TouchableOpacity
                  onPress={() => setIsPreviewVisible(false)}
                  className="mt-6 bg-white px-8 py-3 rounded-full"
                >
                  <Text className="text-slate-900 font-bold">Cerrar</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            </Modal>
          </View>

          {/* Sección de información personal */}
          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Información Personal
            </Text>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">
                Nombre Completo
              </Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="Ingresa tu nombre completo"
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <TouchableOpacity
              onPress={updateProfile}
              disabled={loading}
              className="bg-indigo-600 px-6 py-3 rounded-lg shadow-md shadow-indigo-600/30"
            >
              <Text className="text-white font-bold text-center">
                {loading ? "Guardando..." : "Guardar Cambios"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sección de correo electrónico */}
          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Correo Electrónico
            </Text>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">
                Email
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="correo@ejemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <TouchableOpacity
              onPress={updateEmail}
              disabled={loading}
              className="bg-indigo-600 px-6 py-3 rounded-lg shadow-md shadow-indigo-600/30"
            >
              <Text className="text-white font-bold text-center">
                {loading ? "Actualizando..." : "Actualizar Email"}
              </Text>
            </TouchableOpacity>

            <Text className="text-slate-500 text-xs mt-2">
              Se enviará un correo de confirmación a tu nueva dirección
            </Text>
          </View>

          {/* Sección de contraseña */}
          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Cambiar Contraseña
            </Text>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">
                Nueva Contraseña
              </Text>
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Mínimo 6 caracteres"
                secureTextEntry
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">
                Confirmar Contraseña
              </Text>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Repite la nueva contraseña"
                secureTextEntry
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <TouchableOpacity
              onPress={updatePassword}
              disabled={loading || !newPassword || !confirmPassword}
              className={`px-6 py-3 rounded-lg shadow-md ${
                loading || !newPassword || !confirmPassword
                  ? "bg-slate-400"
                  : "bg-indigo-600 shadow-indigo-600/30"
              }`}
            >
              <Text className="text-white font-bold text-center">
                {loading ? "Actualizando..." : "Cambiar Contraseña"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sección de Datos Bancarios */}
          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Datos Bancarios de Pago
            </Text>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">Banco</Text>
              <TextInput
                value={bankBanco}
                onChangeText={setBankBanco}
                placeholder="Ej. Bancoppel"
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">Beneficiario</Text>
              <TextInput
                value={bankBeneficiario}
                onChangeText={setBankBeneficiario}
                placeholder="Ej. Nombre del titular"
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">Número de Cuenta</Text>
              <TextInput
                value={bankCuenta}
                onChangeText={setBankCuenta}
                placeholder="Ej. 4169 1608 5392 8977"
                keyboardType="numeric"
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">CLABE Interbancaria</Text>
              <TextInput
                value={bankClabe}
                onChangeText={setBankClabe}
                placeholder="Ej. 137628103732170052"
                keyboardType="numeric"
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <TouchableOpacity
              onPress={saveBankSettings}
              disabled={loadingBank}
              className="bg-indigo-600 px-6 py-3 rounded-lg shadow-md shadow-indigo-600/30"
            >
              {loadingBank ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text className="text-white font-bold text-center">Guardar Datos Bancarios</Text>
              )}
            </TouchableOpacity>
          </View>

          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Contenido de la Sección de Pagos
            </Text>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">Título principal</Text>
              <TextInput
                value={paymentContent.headerTitle}
                onChangeText={(value) => updatePaymentContentField("headerTitle", value)}
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">Subtítulo principal</Text>
              <TextInput
                value={paymentContent.headerSubtitle}
                onChangeText={(value) => updatePaymentContentField("headerSubtitle", value)}
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            {paymentContent.instructions.map((instruction, index) => (
              <View key={`instruction-${index}`} className="mb-4">
                <Text className="text-slate-700 text-sm font-semibold mb-2">{`Instrucción ${index + 1}`}</Text>
                <TextInput
                  value={instruction}
                  onChangeText={(value) => updatePaymentContentArrayField("instructions", index, value)}
                  multiline
                  className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
                />
              </View>
            ))}

            <View className="mb-4">
              <Text className="text-slate-700 text-sm font-semibold mb-2">Teléfono de contacto</Text>
              <TextInput
                value={paymentContent.contactPhone}
                onChangeText={(value) => updatePaymentContentField("contactPhone", value)}
                className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
              />
            </View>

            {paymentContent.locationLines.map((line, index) => (
              <View key={`location-${index}`} className="mb-4">
                <Text className="text-slate-700 text-sm font-semibold mb-2">{`Dirección ${index + 1}`}</Text>
                <TextInput
                  value={line}
                  onChangeText={(value) => updatePaymentContentArrayField("locationLines", index, value)}
                  className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
                />
              </View>
            ))}

            {paymentContent.documents.map((document, index) => (
              <View key={`document-${index}`} className="mb-4">
                <Text className="text-slate-700 text-sm font-semibold mb-2">{`Documento ${index + 1}`}</Text>
                <TextInput
                  value={document}
                  onChangeText={(value) => updatePaymentContentArrayField("documents", index, value)}
                  multiline
                  className="border border-slate-300 rounded-lg px-4 py-3 text-slate-900 bg-white"
                />
              </View>
            ))}

            <TouchableOpacity
              onPress={savePaymentContentSettings}
              disabled={loadingPaymentContent}
              className="bg-indigo-600 px-6 py-3 rounded-lg shadow-md shadow-indigo-600/30"
            >
              {loadingPaymentContent ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text className="text-white font-bold text-center">Guardar Contenido de Pagos</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Sección de Catálogos y Tarifarios */}
          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Catálogo de Cursos y Tarifario
            </Text>

            {loadingFiles ? (
              <ActivityIndicator size="large" color="#6366f1" className="my-4" />
            ) : (
              <View>
                {/* Categoría Catálogo */}
                <View className="mb-6">
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-base font-bold text-slate-700">Archivos del Catálogo</Text>
                    <TouchableOpacity
                      onPress={() => uploadFileToBucket("Catalogos")}
                      className="bg-indigo-600 px-3 py-2 rounded-lg"
                    >
                      <Text className="text-white text-xs font-bold">Subir Imagen/PDF</Text>
                    </TouchableOpacity>
                  </View>
                  
                  {catalogFiles.length === 0 ? (
                    <Text className="text-slate-500 text-xs italic my-1">No hay archivos personalizados. Se mostrarán los predeterminados.</Text>
                  ) : (
                    catalogFiles.map((file) => (
                      <View key={file.id || file.name} className="flex-row justify-between items-center bg-slate-50 p-2.5 rounded-lg mb-2 border border-slate-200">
                        <Text className="text-slate-700 text-sm flex-1 mr-2" numberOfLines={1}>{file.name}</Text>
                        <TouchableOpacity
                          onPress={() => deleteFileFromBucket("Catalogos", file.name)}
                          className="bg-red-50 p-1.5 rounded-full"
                        >
                          <Svg height="16" viewBox="0 -960 960 960" width="16" fill="#ef4444">
                            <Path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                          </Svg>
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </View>

                {/* Categoría Tarifario */}
                <View className="mb-2">
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-base font-bold text-slate-700">Archivos del Tarifario</Text>
                    <TouchableOpacity
                      onPress={() => uploadFileToBucket("Tarifarios")}
                      className="bg-indigo-600 px-3 py-2 rounded-lg"
                    >
                      <Text className="text-white text-xs font-bold">Subir Imagen/PDF</Text>
                    </TouchableOpacity>
                  </View>
                  
                  {tarifarioFiles.length === 0 ? (
                    <Text className="text-slate-500 text-xs italic my-1">No hay archivos personalizados. Se mostrarán los predeterminados.</Text>
                  ) : (
                    tarifarioFiles.map((file) => (
                      <View key={file.id || file.name} className="flex-row justify-between items-center bg-slate-50 p-2.5 rounded-lg mb-2 border border-slate-200">
                        <Text className="text-slate-700 text-sm flex-1 mr-2" numberOfLines={1}>{file.name}</Text>
                        <TouchableOpacity
                          onPress={() => deleteFileFromBucket("Tarifarios", file.name)}
                          className="bg-red-50 p-1.5 rounded-full"
                        >
                          <Svg height="16" viewBox="0 -960 960 960" width="16" fill="#ef4444">
                            <Path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                          </Svg>
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
