import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

const TablaAsesores = ({
  data,
  loading = false,
  query,
  isRefetching,
  onRefresh,
  onEdit,
  onDelete,
  onView,
}) => {
  const [sortKey, setSortKey] = useState("nombre_asesor");
  const [sortDir, setSortDir] = useState("asc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filteredRows = data.filter((item) => {
      if (!q) return true;

      const phone = String(item.telefono_asesor || "").replace(/\D/g, "");
      const phoneQuery = q.replace(/\D/g, "");

      return (
        String(item.nombre_asesor || "").toLowerCase().includes(q) ||
        String(item.correo_asesor || "").toLowerCase().includes(q) ||
        String(item.especialidad_asesor || "").toLowerCase().includes(q) ||
        String(item.direccion_asesor || "").toLowerCase().includes(q) ||
        String(item.notas || "").toLowerCase().includes(q) ||
        (phoneQuery && phone.includes(phoneQuery))
      );
    });

    return [...filteredRows].sort((a, b) => {
      let left = a[sortKey] ?? "";
      let right = b[sortKey] ?? "";

      if (typeof left === "string") left = left.toLowerCase();
      if (typeof right === "string") right = right.toLowerCase();

      if (left < right) return sortDir === "asc" ? -1 : 1;
      if (left > right) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, query, sortDir, sortKey]);

  const SortHeader = ({ label, field, flex = 1, center = false }) => (
    <Pressable
      onPress={() => {
        if (!field) return;
        setSortKey(field);
        setSortDir((current) =>
          sortKey === field ? (current === "asc" ? "desc" : "asc") : "asc",
        );
      }}
      className="py-3 px-3"
      style={{ flex, alignItems: center ? "center" : "flex-start" }}
      android_ripple={{ color: "rgba(0,0,0,0.05)" }}
    >
      <View className="flex-row items-center gap-1">
        <Text className="text-slate-800 font-semibold text-xs sm:text-sm uppercase tracking-wide">
          {label}
        </Text>
        {sortKey === field && (
          <Svg width={12} height={12} viewBox="0 -960 960 960" fill="#334155">
            {sortDir === "asc" ? (
              <Path d="M480-680 240-440h480L480-680Z" />
            ) : (
              <Path d="M240-520h480L480-280 240-520Z" />
            )}
          </Svg>
        )}
      </View>
    </Pressable>
  );

  return (
    <View className="px-2 pb-4 relative flex-1">
      <View
        className={`rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm ${Platform.OS === "web" ? "flex-1" : ""}`}
        style={{ opacity: loading || isRefetching ? 0.5 : 1 }}
      >
        <ScrollView
          stickyHeaderIndices={[0]}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor="#6F09EA"
            />
          }
        >
          <View className="bg-slate-100 border-b border-slate-200 flex-row">
            <SortHeader label="Nombre" field="nombre_asesor" flex={3} />
            <SortHeader label="Correo" field="correo_asesor" flex={5} />
            <SortHeader label="Telefono" field="telefono_asesor" flex={2} />
            <SortHeader label="Acciones" field={null} flex={1.3} center />
          </View>

          {filtered.length > 0 ? (
            filtered.map((asesor, index) => (
              <Pressable
                key={asesor.id_asesor}
                onPress={() => onView(asesor)}
                className={`flex-row items-center ${index % 2 ? "bg-white" : "bg-slate-50"}`}
                android_ripple={{ color: "rgba(0,0,0,0.04)" }}
              >
                <View style={{ flex: 3 }} className="py-3 px-3">
                  <Text numberOfLines={1} className="text-slate-800 font-medium">
                    {asesor.nombre_asesor}
                  </Text>
                </View>
                <View style={{ flex: 5 }} className="py-3 px-3">
                  <Text numberOfLines={1} className="text-slate-700">
                    {asesor.correo_asesor}
                  </Text>
                </View>
                <View style={{ flex: 2 }} className="py-3 px-3">
                  <Text numberOfLines={1} className="text-slate-700">
                    {asesor.telefono_asesor}
                  </Text>
                </View>
                <View style={{ flex: 1.3 }} className="py-3 px-3">
                  <Pressable onPress={(event) => event?.stopPropagation?.()}>
                    <View className="flex-row items-center justify-around">
                      <TouchableOpacity onPress={() => onEdit(asesor)}>
                        <Svg
                          height="22"
                          viewBox="0 -960 960 960"
                          width="22"
                          fill="#3b82f6"
                        >
                          <Path d="M200-200h56l345-345-56-56-345 345v56Zm572-403L602-771l56-56q23-23 56.5-23t56.5 23l56 56q23 23 23 56.5T849-602l-57 57Zm-58 59L290-120H120v-170l424-424 170 170Z" />
                        </Svg>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => onDelete(asesor.id_asesor)}>
                        <Svg
                          height="22"
                          viewBox="0 -960 960 960"
                          width="22"
                          fill="#ef4444"
                        >
                          <Path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                        </Svg>
                      </TouchableOpacity>
                    </View>
                  </Pressable>
                </View>
              </Pressable>
            ))
          ) : (
            <View className="p-8 items-center justify-center bg-white">
              <Text className="text-slate-500 text-center font-medium">
                {query
                  ? "No se encontraron asesores para tu busqueda."
                  : "Aun no hay asesores registrados."}
              </Text>
              <Text className="text-slate-400 text-center text-sm mt-1">
                {query
                  ? "Intenta con otras palabras clave."
                  : "Agrega un nuevo asesor para comenzar."}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      {(loading || isRefetching) && (
        <View
          style={StyleSheet.absoluteFill}
          className="absolute inset-0 bg-white/50 flex items-center justify-center rounded-xl"
        >
          <ActivityIndicator size="large" color="#6F09EA" />
        </View>
      )}
    </View>
  );
};

export default TablaAsesores;
