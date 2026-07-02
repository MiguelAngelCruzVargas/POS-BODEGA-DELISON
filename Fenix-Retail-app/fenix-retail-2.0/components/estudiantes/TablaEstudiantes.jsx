import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

const MONTH_NAMES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const MONTH_NAMES_SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

const TablaEstudiantes = ({
  data,
  query,
  isRefetching,
  onRefresh,
  onDelete,
  onViewDetails,
  onStatusChange,
  showOnlyActive = true,
  selectedYear = "all",
  selectedMonth = "all",
}) => {
  const [sortKey, setSortKey] = useState("nombre_estudiante");
  const [sortDir, setSortDir] = useState("asc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const rows = data.filter((student) => {
      if (showOnlyActive && !student.estatus_alumno) return false;

      const dateString = student.fecha_inscripcion?.split("T")[0] || "";
      const [year = "", month = "", day = ""] = dateString.split("-");

      if (selectedYear !== "all" && year !== String(selectedYear)) return false;
      if (selectedMonth !== "all" && month !== String(selectedMonth).padStart(2, "0")) {
        return false;
      }

      if (!q) return true;

      if (String(student.nombre_estudiante || "").toLowerCase().includes(q)) return true;
      if (String(student.curso_asignado || "").toLowerCase().includes(q)) return true;
      if (String(student.grupo || "").toLowerCase().includes(q)) return true;

      const statusSynonyms = {
        activo: true,
        activa: true,
        active: true,
        inscrito: true,
        inscrita: true,
        vigente: true,
        inactivo: false,
        inactiva: false,
        inactive: false,
        baja: false,
        suspendido: false,
        suspendida: false,
      };

      for (const [synonym, value] of Object.entries(statusSynonyms)) {
        if (synonym.includes(q) && student.estatus_alumno === value) return true;
      }

      if (!dateString) return false;

      const monthIndex = parseInt(month, 10) - 1;
      const monthName = MONTH_NAMES[monthIndex] || "";
      const monthNameShort = MONTH_NAMES_SHORT[monthIndex] || "";
      const naturalDates = [
        dateString,
        `${day}/${month}/${year}`,
        `${day}-${month}-${year}`,
        `${parseInt(day || "0", 10)} de ${monthName}`,
        `${parseInt(day || "0", 10)} ${monthName}`,
        `${monthName} ${parseInt(day || "0", 10)}`,
        `${monthNameShort} ${parseInt(day || "0", 10)}`,
      ];

      return (
        year.includes(q) ||
        month.includes(q) ||
        day.includes(q) ||
        monthName.includes(q) ||
        monthNameShort.includes(q) ||
        naturalDates.some((variant) => variant.includes(q))
      );
    });

    return [...rows].sort((a, b) => {
      let left = a[sortKey] ?? "";
      let right = b[sortKey] ?? "";

      if (typeof left === "string") left = left.toLowerCase();
      if (typeof right === "string") right = right.toLowerCase();

      if (left < right) return sortDir === "asc" ? -1 : 1;
      if (left > right) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, query, selectedMonth, selectedYear, showOnlyActive, sortDir, sortKey]);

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
    <View className="px-2 flex-1">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            tintColor="#6F09EA"
          />
        }
      >
        <View className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
          <View className="bg-slate-100 border-b border-slate-200 flex-row">
            <SortHeader label="Nombre" field="nombre_estudiante" flex={4} />
            <SortHeader label="Ultimo Curso" field="curso_asignado" flex={3} />
            <SortHeader label="Grupo" field="grupo" flex={2} center />
            <SortHeader label="Estatus" field="estatus_alumno" flex={1.5} center />
            <SortHeader label="" field={null} flex={1.5} center />
          </View>

          {filtered.length > 0 ? (
            filtered.map((student, index) => (
              <View
                key={student.id_estudiante || index}
                className={`flex-row items-center border-t border-slate-200 ${index % 2 ? "bg-white" : "bg-slate-50"}`}
              >
                <TouchableOpacity
                  style={{ flex: 10.5, flexDirection: "row" }}
                  onPress={() => onViewDetails(student)}
                >
                  <Text style={{ flex: 4 }} className="p-3 text-slate-800" numberOfLines={1}>
                    {student.nombre_estudiante}
                  </Text>
                  <Text style={{ flex: 3 }} className="p-3 text-slate-700" numberOfLines={1}>
                    {student.curso_asignado}
                  </Text>
                  <Text
                    style={{ flex: 2, textAlign: "center" }}
                    className="p-3 text-slate-700"
                  >
                    {student.grupo}
                  </Text>
                </TouchableOpacity>

                <View
                  style={{ flex: 1.5 }}
                  className="p-3 flex-row justify-center items-center"
                >
                  <TouchableOpacity onPress={() => onStatusChange(student)} className="p-2">
                    <View
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 8,
                        backgroundColor: student.estatus_alumno ? "#22c55e" : "#ef4444",
                        borderWidth: 2,
                        borderColor: student.estatus_alumno ? "#16a34a" : "#dc2626",
                      }}
                    />
                  </TouchableOpacity>
                </View>

                <View
                  style={{ flex: 1.5 }}
                  className="p-3 flex-row justify-center items-center gap-x-4"
                >
                  <TouchableOpacity onPress={() => onDelete(student.id_estudiante)}>
                    <Svg height="22" viewBox="0 -960 960 960" width="22" fill="#ef4444">
                      <Path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                    </Svg>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <View className="p-8 items-center justify-center bg-white">
              <Text className="text-slate-500 text-center font-medium">
                {query
                  ? "No se encontraron resultados para tu busqueda."
                  : "Aun no hay estudiantes registrados."}
              </Text>
              <Text className="text-slate-400 text-center text-sm mt-1">
                {query
                  ? "Intenta con otras palabras clave."
                  : "Agrega un nuevo estudiante para comenzar."}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {isRefetching && (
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

export default TablaEstudiantes;
