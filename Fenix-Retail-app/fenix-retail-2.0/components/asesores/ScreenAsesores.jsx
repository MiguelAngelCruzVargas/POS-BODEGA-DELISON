import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { supabase } from "../../lib/supabase";
import RegistroAsesor from "./RegistroAsesor";
import TablaAsesores from "./TablaAsesores";

const ScreenAsesores = () => {
  const [asesores, setAsesores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingAsesor, setEditingAsesor] = useState(null);
  const [viewOnly, setViewOnly] = useState(false);
  const formAnimation = useRef(new Animated.Value(0)).current;
  const { height } = useWindowDimensions();

  const fetchAsesores = useCallback(async () => {
    const showRefetch = asesores.length > 0;
    if (showRefetch) {
      setIsRefetching(true);
    } else {
      setLoading(true);
    }

    const { data, error } = await supabase
      .from("asesores")
      .select("*")
      .order("id_asesor", { ascending: false });

    if (!error && data) {
      setAsesores(data);
    }

    setLoading(false);
    setIsRefetching(false);
  }, [asesores.length]);

  const handleRefresh = useCallback(async () => {
    if (isRefetching || loading) return;
    await fetchAsesores();
  }, [fetchAsesores, isRefetching, loading]);

  useFocusEffect(
    useCallback(() => {
      fetchAsesores();
    }, [fetchAsesores]),
  );

  const handleDelete = (idAsesor) => {
    Alert.alert(
      "Confirmar eliminacion",
      "Estas seguro de que quieres eliminar este asesor?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("asesores")
              .delete()
              .eq("id_asesor", idAsesor);

            if (error) {
              Alert.alert("Error", "No se pudo eliminar el asesor.");
              return;
            }

            handleRefresh();
          },
        },
      ],
    );
  };

  const openForm = (asesor = null, readOnly = false) => {
    setEditingAsesor(asesor);
    setViewOnly(readOnly);
    setIsFormVisible(true);
    Animated.timing(formAnimation, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const handleCloseForm = (formHasUnsavedChanges = false) => {
    const closeAction = () => {
      Animated.timing(formAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setIsFormVisible(false);
        setEditingAsesor(null);
        setViewOnly(false);
        handleRefresh();
      });
    };

    if (!formHasUnsavedChanges) {
      closeAction();
      return;
    }

    Alert.alert(
      "Cambios sin guardar",
      "Tienes cambios sin guardar. Deseas descartarlos?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Descartar",
          style: "destructive",
          onPress: closeAction,
        },
      ],
    );
  };

  const formContainerStyle = {
    transform: [
      {
        translateY: formAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [height, 0],
        }),
      },
    ],
  };

  return (
    <View className="flex-1 bg-slate-50 relative">
      <View className="flex-row items-center justify-between p-4">
        <View className="flex-row items-center bg-white border border-slate-300 rounded-full px-3 py-1 shadow-sm">
          <Svg height="20" viewBox="0 -960 960 960" width="20" fill="#9ca3af">
            <Path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" />
          </Svg>
          <TextInput
            placeholder="Buscar asesor..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            className="ml-2 text-base"
          />
        </View>

        <TouchableOpacity
          onPress={() => openForm()}
          className="bg-indigo-600 p-2 rounded-full shadow-md shadow-indigo-600/30 flex-row items-center px-4"
        >
          <Svg height="18" viewBox="0 -960 960 960" width="18" fill="#ffffff">
            <Path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
          </Svg>
          <Text className="text-white font-bold ml-2">Agregar Asesor</Text>
        </TouchableOpacity>
      </View>

      <TablaAsesores
        data={asesores}
        loading={loading}
        query={searchTerm}
        isRefetching={isRefetching}
        onRefresh={handleRefresh}
        onEdit={(asesor) => openForm(asesor, false)}
        onDelete={handleDelete}
        onView={(asesor) => openForm(asesor, true)}
      />

      {isFormVisible && (
        <Animated.View
          style={[StyleSheet.absoluteFill, formContainerStyle]}
          className="absolute inset-0 z-10 bg-slate-50"
        >
          <RegistroAsesor
            key={editingAsesor ? `edit-${editingAsesor.id_asesor}` : "new"}
            asesorToEdit={editingAsesor}
            onFormClose={handleCloseForm}
            viewOnly={viewOnly}
          />
        </Animated.View>
      )}

      {loading && asesores.length === 0 && (
        <View className="absolute inset-0 items-center justify-center bg-slate-50/80">
          <ActivityIndicator size="large" color="#6F09EA" />
        </View>
      )}
    </View>
  );
};

export default ScreenAsesores;
