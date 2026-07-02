import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";
import { useFocusEffect } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { supabase } from "../../lib/supabase";
import { ingresosHeaders } from "./TablaEgresos";

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const TablaIngresos = ({ onEdit, refreshTrigger, dateFilter }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("desc");

  const currencyFormatter = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const { data: ingresos, error } = await supabase
        .from("ingresos")
        .select("*")
        .order("fecha_ingreso", { ascending: false });

      if (error) throw error;
      setData(ingresos || []);
    } catch (error) {
      console.error("Error fetching ingresos:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshTrigger]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const handlePrintIngreso = async (ingreso) => {
    try {
      const formattedDate = ingreso.fecha_ingreso || new Date().toISOString().split("T")[0];
      const amount = Number(ingreso.monto_ingreso || 0);
      const concept = ingreso.nombre_ingreso || "Abono / Pago";
      const student = ingreso.desc_ingreso || "Cliente General";
      const id = ingreso.id_ingresos || "0000";

      const htmlContent = `
        <html>
          <body style="font-family: Helvetica, Arial, sans-serif; padding: 20px; color: #333;">
            <div style="max-width:300px;margin:0 auto;border:1px dashed #ccc;padding:15px;border-radius:5px;">
              <div style="text-align:center;font-weight:bold;font-size:18px;">MQerk Academy</div>
              <div style="text-align:center;font-size:12px;color:#666;margin-bottom:15px;">Comprobante de Ingreso</div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin:4px 0;"><span><b>Folio:</b></span><span>ING-${String(id).padStart(4, "0")}</span></div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin:4px 0;"><span><b>Fecha:</b></span><span>${formattedDate}</span></div>
              <hr style="border-top:1px dashed #ccc;border-bottom:none;" />
              <div style="display:flex;justify-content:space-between;font-size:13px;margin:4px 0;"><span><b>Alumno:</b></span><span>${student}</span></div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin:4px 0;"><span><b>Concepto:</b></span><span>${concept}</span></div>
              <hr style="border-top:1px dashed #ccc;border-bottom:none;" />
              <div style="display:flex;justify-content:space-between;font-size:15px;margin:4px 0;"><span><b>Total Recibido:</b></span><span>${currencyFormatter.format(amount)}</span></div>
            </div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await shareAsync(uri, {
        UTI: ".pdf",
        mimeType: "application/pdf",
        dialogTitle: `Ticket-Ingreso-${id}.pdf`,
      });
    } catch (error) {
      console.error("Error al imprimir ticket de ingreso:", error);
      Alert.alert("Error", "No se pudo imprimir el ticket.");
    }
  };

  const handleDelete = (ingreso) => {
    Alert.alert(
      "Eliminar ingreso",
      `Estas seguro de que deseas eliminar el ingreso "${ingreso.nombre_ingreso}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("ingresos")
                .delete()
                .eq("id_ingresos", ingreso.id_ingresos);
              if (error) throw error;
              await fetchData();
            } catch (error) {
              console.error("Error deleting ingreso:", error);
              Alert.alert("Error", "No se pudo eliminar el ingreso.");
            }
          },
        },
      ],
    );
  };

  const filteredAndGroupedData = useMemo(() => {
    const now = new Date();
    let filtered = data;

    if (dateFilter) {
      filtered = filtered.filter((item) => {
        if (!item.fecha_ingreso) return false;
        const [year, month, day] = item.fecha_ingreso.split("-").map(Number);
        const itemDate = new Date(year, month - 1, day, 12, 0, 0);

        if (dateFilter === "last_month") {
          const oneMonthAgo = new Date(now);
          oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
          oneMonthAgo.setHours(0, 0, 0, 0);
          return itemDate >= oneMonthAgo;
        }

        if (dateFilter === "3_months_ago") {
          const threeMonthsAgo = new Date(now);
          threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
          threeMonthsAgo.setHours(0, 0, 0, 0);
          return itemDate >= threeMonthsAgo;
        }

        if (String(dateFilter).startsWith("year-")) {
          return itemDate.getFullYear() === Number(String(dateFilter).split("-")[1]);
        }

        return true;
      });
    }

    if (sortKey) {
      filtered = [...filtered].sort((a, b) => {
        let left = a[sortKey] ?? "";
        let right = b[sortKey] ?? "";
        if (typeof left === "string") left = left.toLowerCase();
        if (typeof right === "string") right = right.toLowerCase();
        if (left < right) return sortDir === "asc" ? -1 : 1;
        if (left > right) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    const groups = {};
    filtered.forEach((item) => {
      if (!item.fecha_ingreso) return;
      const [year, month] = item.fecha_ingreso.split("-");
      const monthIndex = Number(month) - 1;
      const key = `${year}-${monthIndex}-${MONTH_NAMES[monthIndex]}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });

    const keys = Object.keys(groups).sort((a, b) => {
      const [yearA, monthA] = a.split("-").map(Number);
      const [yearB, monthB] = b.split("-").map(Number);
      if (yearA !== yearB) return yearB - yearA;
      return monthB - monthA;
    });

    return { keys, data: groups };
  }, [data, dateFilter, sortDir, sortKey]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  return (
    <View className="flex-1">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />
        }
      >
        <View className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
          <View className="bg-slate-100 border-b border-slate-200 flex-row">
            {ingresosHeaders.map((header) => (
              <TouchableOpacity
                key={header.key || header.title}
                style={{ flex: header.flex, alignItems: header.center ? "center" : "flex-start" }}
                className="py-3 px-3 flex-row"
                onPress={() => {
                  if (!header.key) return;
                  if (sortKey === header.key) {
                    setSortDir((current) => (current === "asc" ? "desc" : "asc"));
                  } else {
                    setSortKey(header.key);
                    setSortDir("asc");
                  }
                }}
                disabled={!header.key}
              >
                <Text className="text-slate-800 font-semibold text-xs uppercase tracking-wide">
                  {header.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loading ? (
            <View className="p-8 items-center justify-center bg-white">
              <ActivityIndicator size="large" color="#6366f1" />
              <Text className="text-slate-500 text-center font-medium mt-4">
                Cargando ingresos...
              </Text>
            </View>
          ) : filteredAndGroupedData.keys.length > 0 ? (
            filteredAndGroupedData.keys.map((key) => {
              const [year, , monthName] = key.split("-");
              const displayLabel =
                Number(year) === new Date().getFullYear() ? monthName : `${monthName} ${year}`;

              return (
                <View key={key}>
                  <View className="bg-indigo-600 py-3 px-4 flex-row items-center border-t border-indigo-700">
                    <Svg height="20" viewBox="0 -960 960 960" width="20" fill="#ffffff">
                      <Path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Z" />
                    </Svg>
                    <Text className="text-white font-bold text-lg ml-2">{displayLabel}</Text>
                  </View>

                  {filteredAndGroupedData.data[key].map((ingreso, index) => (
                    <View
                      key={ingreso.id_ingresos || index}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        borderTopWidth: 1,
                        borderTopColor: "#e2e8f0",
                        backgroundColor: index % 2 ? "#ffffff" : "#f8fafc",
                      }}
                    >
                      <Text style={{ flex: 4 }} className="p-3 text-slate-800" numberOfLines={1}>
                        {ingreso.nombre_ingreso}
                      </Text>
                      <Text style={{ flex: 5 }} className="p-3 text-slate-700" numberOfLines={1}>
                        {ingreso.desc_ingreso || "-"}
                      </Text>
                      <Text style={{ flex: 2.3 }} className="p-3 text-slate-600 text-center">
                        {formatDateShort(ingreso.fecha_ingreso)}
                      </Text>
                      <Text style={{ flex: 2.5 }} className="p-3 text-slate-800 font-medium text-center">
                        {currencyFormatter.format(ingreso.monto_ingreso || 0)}
                      </Text>
                      <View
                        style={{ flex: 1, flexDirection: "row", justifyContent: "center", gap: 12 }}
                        className="p-3"
                      >
                        <TouchableOpacity onPress={() => handlePrintIngreso(ingreso)}>
                          <Svg height="20" viewBox="0 -960 960 960" width="20" fill="#10b981">
                            <Path d="M640-640v-120H320v120h320Zm-80 400v-80H400v80h160Zm80 80H240v-240h480v240Zm80-240q0-33-23.5-56.5T720-480q-33 0-56.5 23.5T640-400q0 33 23.5 56.5T720-320q33 0 56.5-23.5T800-400Zm80-80v-200q0-50-35-85t-85-35H200q-50 0-85 35t-35 85v200q0 50 35 85t85 35h80v120h480v-120h80q50 0 85-35t35-85Z" />
                          </Svg>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => onEdit(ingreso)}>
                          <Svg height="20" viewBox="0 -960 960 960" width="20" fill="#6366f1">
                            <Path d="M200-200h56l345-345-56-56-345 345v56Zm572-403L602-771l56-56q23-23 56.5-23t56.5 23l56 56q23 23 23 56.5T849-602l-57 57Zm-58 59L290-120H120v-170l424-424 170 170Z" />
                          </Svg>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(ingreso)}>
                          <Svg height="20" viewBox="0 -960 960 960" width="20" fill="#dc2626">
                            <Path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                          </Svg>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              );
            })
          ) : (
            <View className="p-8 items-center justify-center bg-white">
              <Text className="text-slate-500 text-center font-medium">
                No hay ingresos registrados.
              </Text>
              <Text className="text-slate-400 text-center text-sm mt-1">
                Agrega un nuevo ingreso para comenzar.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const formatDateShort = (dateString) => {
  if (!dateString) return "-";
  const [, month, day] = dateString.split("-").map(Number);
  const monthName = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][month - 1];
  return `${day} ${monthName}`;
};

export default TablaIngresos;
