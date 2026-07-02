import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  ActivityIndicator,
  Alert,
  StyleSheet,
  RefreshControl,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";
import { useFocusEffect } from "@react-navigation/native";
import { supabase } from "../../lib/supabase";
import RegistroVenta from "./RegistroVenta";
import TablaVentasPendientes from "./TablaVentasPendientes";

const SeccionVentas = ({ onFormToggle, navigation }) => {
  const [estudiantesConAdeudo, setEstudiantesConAdeudo] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // --- Estados para la animación del formulario ---
  const [isFormVisible, setIsFormVisible] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  // Estados para el modal de pago
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [coursePaymentModalVisible, setCoursePaymentModalVisible] =
    useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [selectedDebtForPayment, setSelectedDebtForPayment] = useState(null);
  const [selectedCourseForPayment, setSelectedCourseForPayment] =
    useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  // Estado para el filtro de año
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [availableYears, setAvailableYears] = useState([]);

  const handleGenerateSale = () => {
    setIsFormVisible(true);
    Animated.spring(anim, {
      toValue: 1,
      useNativeDriver: true,
      bounciness: 4,
    }).start();
  };

  const handleCloseForm = () => {
    Animated.timing(anim, {
      toValue: 0,
      duration: 200, // Duración corta para una salida rápida
      useNativeDriver: true,
    }).start(() => {
      setIsFormVisible(false); // Oculta el componente después de la animación
      // Actualizar la tabla después de cerrar el formulario
      handleRefresh();
    });
  };

  const handleReprint = async (transaccion) => {
    try {
      console.log("Reimprimiendo ticket para transacción:", transaccion);

      // Verificar que tenemos el ID de la transacción
      if (!transaccion || !transaccion.id_transaccion) {
        Alert.alert("Error", "No se pudo identificar la transacción.");
        return;
      }

      // Generar el folio con el formato MQ-YEAR-ID (con padding de 4 dígitos)
      const fechaParts = transaccion.fecha_transaction.split("T")[0].split("-");
      const year = parseInt(fechaParts[0], 10);
      const paddedId = String(transaccion.id_transaccion).padStart(4, "0");
      const folio = `MQ-${year}-${paddedId}`;

      // Nombre del archivo que buscamos
      const ticketFileName = `Ticket-MQerKAcademy-${folio}.pdf`;

      console.log("Buscando archivo:", ticketFileName);

      // Buscar el archivo en el álbum Fenix-Retail
      try {
        // Obtener permisos
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permisos necesarios",
            "Se necesitan permisos para acceder a los archivos guardados.",
          );
          return;
        }

        // En lugar de buscar por álbum, buscar directamente en todos los assets
        // Esto es más confiable porque el álbum puede no estar indexado correctamente
        console.log("Buscando en todos los assets...");

        const { assets } = await MediaLibrary.getAssetsAsync({
          first: 1000, // Obtener hasta 1000 archivos
          mediaType: "unknown", // Para PDFs y otros archivos
          sortBy: [[MediaLibrary.SortBy.creationTime, false]], // Más recientes primero
        });

        // Buscar el archivo por nombre
        const foundAsset = assets.find(
          (asset) => asset.filename === ticketFileName,
        );

        if (foundAsset) {
          console.log("Ticket encontrado:", foundAsset.uri);

          // Compartir el archivo encontrado
          await shareAsync(foundAsset.uri, {
            UTI: ".pdf",
            mimeType: "application/pdf",
            dialogTitle: ticketFileName,
          });
        } else {
          // Listar algunos archivos para debugging
          const pdfFiles = assets
            .filter(
              (a) => a.filename && a.filename.toLowerCase().includes(".pdf"),
            )
            .slice(0, 5)
            .map((a) => a.filename);

          Alert.alert(
            "Archivo no encontrado",
            `No se encontró el ticket ${folio}.`,
          );
        }
      } catch (error) {
        console.error("Error buscando archivo:", error);
        Alert.alert(
          "Error",
          `No se pudo acceder al archivo guardado.\n\n${error.message}`,
        );
      }
    } catch (error) {
      console.error("Error al reimprimir ticket:", error);
      Alert.alert("Error", "No se pudo reimprimir el ticket: " + error.message);
    }
  };

  useEffect(() => {
    // Informa al componente padre si el formulario está visible para deshabilitar el swipe
    onFormToggle(isFormVisible);
  }, [isFormVisible, onFormToggle]);

  // Estilos de animación que se aplicarán al contenedor del formulario
  const formContainerStyle = {
    // El formulario se escala desde 0.95 a 1 (zoom in)
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.95, 1],
        }),
      },
    ],
    // El formulario se desvanece de 0 a 1
    opacity: anim,
  };

  const fetchEstudiantesConAdeudo = async () => {
    // Consultamos la tabla 'transacciones' en lugar de 'alumnos'
    // Filtramos por pendiente > 0 para obtener solo las deudas
    const { data, error } = await supabase
      .from("transacciones")
      .select(
        `
        *,
        alumnos!fk_transacciones_alumno (id_alumno, nombre_alumno, grupo, direccion_alumno, estatus_alumno),
        cursos (nombre_curso, costo_curso)
      `,
      )
      .gt("pendiente", 0) // Solo transacciones con deuda
      .order("fecha_transaction", { ascending: false }); // Ordenar por fecha más reciente

    if (!error && data) {
      const formattedData = data.map((t) => {
        // Mapeamos los datos de la transacción al formato que espera la tabla
        // Usamos los datos del alumno relacionado
        const alumno = t.alumnos || {};
        const curso = t.cursos || {};

        return {
          // Datos de la transacción como base
          id_transaccion: t.id_transaccion,
          fecha_transaction: t.fecha_transaction,
          monto_pendiente: t.pendiente,
          total: t.total,
          anticipo: t.anticipo,

          // Datos del alumno (aplanados)
          id_alumno: alumno.id_alumno, // Importante para las acciones (editar, etc.)
          nombre_alumno: alumno.nombre_alumno || "Desconocido",
          grupo: t.grupo_alumno || alumno.grupo || "Sin grupo", // Priorizamos el grupo de la transacción
          direccion_alumno: alumno.direccion_alumno,
          estatus_alumno: alumno.estatus_alumno,

          // Datos del curso
          nombre_curso: curso.nombre_curso || "Sin curso",
          costo_curso: curso.costo_curso,
        };
      });

      // Extraer años únicos de todas las transacciones
      const years = [
        ...new Set(
          formattedData
            .map((t) => {
              if (t.fecha_transaction) {
                return new Date(t.fecha_transaction).getFullYear();
              }
              return null;
            })
            .filter((y) => y !== null),
        ),
      ].sort((a, b) => b - a);

      setAvailableYears(years);
      setEstudiantesConAdeudo(formattedData);
    } else if (error) {
      console.error("Error fetching deudas:", error);
    }
    setLoading(false);
    setIsRefetching(false);
  };

  const handleRefresh = async () => {
    if (isRefetching || loading) return;
    setIsRefetching(true);
    await fetchEstudiantesConAdeudo();
  };

  useFocusEffect(
    useCallback(() => {
      if (estudiantesConAdeudo.length > 0) setIsRefetching(true);
      else setLoading(true);
      fetchEstudiantesConAdeudo();
    }, []),
  );

  const handleOpenPaymentModal = async (deuda) => {
    setSelectedDebtForPayment(deuda);
    setPaymentModalVisible(true);
    setProcessingPayment(true); // Usamos esto como loading

    try {
      // Obtener todas las transacciones del estudiante
      const { data, error } = await supabase
        .from("transacciones")
        .select(
          `
          pendiente,
          total,
          anticipo,
          curso_id,
          id_transaccion,
          fecha_transaction,
          cursos (nombre_curso)
        `,
        )
        .eq("alumno_id", deuda.id_alumno);

      if (error) throw error;

      let deudaTotal = 0;
      let pagadoTotal = 0;
      const cursosMap = new Map();

      data.forEach((t) => {
        deudaTotal += t.pendiente || 0;
        pagadoTotal +=
          (t.anticipo || 0) +
          ((t.total || 0) - (t.pendiente || 0) - (t.anticipo || 0));

        if (t.curso_id && t.cursos) {
          if (!cursosMap.has(t.curso_id)) {
            cursosMap.set(t.curso_id, {
              id: t.curso_id,
              nombre: t.cursos.nombre_curso,
              pendiente: 0,
              transacciones: [],
              fecha_transaction: t.fecha_transaction, // Guardar la primera fecha
            });
          }
          const curso = cursosMap.get(t.curso_id);
          curso.pendiente += t.pendiente || 0;
          curso.transacciones.push(t);

          // Actualizar con la fecha más reciente
          if (
            t.fecha_transaction &&
            (!curso.fecha_transaction ||
              new Date(t.fecha_transaction) > new Date(curso.fecha_transaction))
          ) {
            curso.fecha_transaction = t.fecha_transaction;
          }
        }
      });

      setStudentDetails({
        deudaTotal,
        pagadoTotal,
        cursos: Array.from(cursosMap.values()),
      });
    } catch (err) {
      console.error("Error fetching student details:", err);
      Alert.alert(
        "Error",
        "No se pudieron cargar los detalles del estudiante.",
      );
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleOpenCoursePaymentModal = (curso) => {
    setSelectedCourseForPayment(curso);
    setPaymentAmount(0);
    setCoursePaymentModalVisible(true);
  };

  const handleProcessPayment = async () => {
    const amount = Number(paymentAmount);
    if (amount <= 0) {
      Alert.alert("Error", "Por favor selecciona un monto válido.");
      return;
    }

    if (amount > selectedCourseForPayment.pendiente) {
      Alert.alert(
        "Error",
        "El monto del abono no puede ser mayor al saldo pendiente.",
      );
      return;
    }

    setProcessingPayment(true);

    try {
      // Buscar las transacciones pendientes para este curso
      const transactions = selectedCourseForPayment.transacciones
        .filter((t) => t.pendiente > 0)
        .sort((a, b) => a.id_transaccion - b.id_transaccion);

      let remainingPayment = amount;

      for (const transaction of transactions) {
        if (remainingPayment <= 0) break;

        const paymentForThisTransaction = Math.min(
          remainingPayment,
          transaction.pendiente,
        );
        const newPendiente = transaction.pendiente - paymentForThisTransaction;

        const { error: updateError } = await supabase
          .from("transacciones")
          .update({ pendiente: newPendiente })
          .eq("id_transaccion", transaction.id_transaccion);

        if (updateError) throw updateError;

        remainingPayment -= paymentForThisTransaction;
      }

      // Registrar el abono en la tabla de ingresos
      const { error: ingresoError } = await supabase.from("ingresos").insert([
        {
          fecha_ingreso: new Date().toISOString().split("T")[0],
          monto_ingreso: amount,
          nombre_ingreso: selectedCourseForPayment.nombre,
          desc_ingreso: selectedDebtForPayment?.nombre_alumno,
        },
      ]);

      if (ingresoError) throw ingresoError;

      Alert.alert("Éxito", "Abono registrado correctamente.");
      setCoursePaymentModalVisible(false);
      // Recargar detalles del estudiante
      handleOpenPaymentModal(selectedDebtForPayment);
      // Recargar lista
      handleRefresh();
    } catch (error) {
      console.error("Error processing payment:", error);
      Alert.alert("Error", "Hubo un problema al procesar el abono.");
    } finally {
      setProcessingPayment(false);
    }
  };

  return (
    <View style={styles_ventas.container}>
      {loading ? (
        <View style={styles_ventas.loadingContainer}>
          <ActivityIndicator size="large" color="#6F09EA" />
        </View>
      ) : (
        <>
          {/* Primera fila: Búsqueda */}
          <View style={styles_ventas.searchContainer}>
            <View style={styles_ventas.searchInputWrapper}>
              <Svg
                height="20"
                viewBox="0 -960 960 960"
                width="20"
                fill="#9ca3af"
              >
                <Path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" />
              </Svg>
              <TextInput
                editable={!isFormVisible}
                placeholder="Buscar por nombre, curso..."
                value={searchTerm}
                onChangeText={setSearchTerm}
                style={styles_ventas.searchInput}
              />
            </View>
          </View>

          {/* Segunda fila: Filtro de año y botón */}
          <View style={styles_ventas.filterRow}>
            {/* Selector de Año */}
            <View style={styles_ventas.yearFilterWrapper}>
              <Svg
                height="18"
                viewBox="0 -960 960 960"
                width="18"
                fill="#6b7280"
              >
                <Path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z" />
              </Svg>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles_ventas.yearFilterScroll}
              >
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {/* Opción "Todos" */}
                  <TouchableOpacity
                    onPress={() => setSelectedYear(null)}
                    style={[
                      styles_ventas.yearButton,
                      selectedYear === null
                        ? styles_ventas.yearButtonActiveTodos
                        : styles_ventas.yearButtonInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles_ventas.yearButtonText,
                        selectedYear === null
                          ? styles_ventas.yearButtonTextActive
                          : styles_ventas.yearButtonTextInactive,
                      ]}
                    >
                      Todos
                    </Text>
                  </TouchableOpacity>
                  {availableYears.map((year) => (
                    <TouchableOpacity
                      key={year}
                      onPress={() => setSelectedYear(year)}
                      style={[
                        styles_ventas.yearButton,
                        selectedYear === year
                          ? styles_ventas.yearButtonActive
                          : styles_ventas.yearButtonInactive,
                      ]}
                    >
                      <Text
                        style={[
                          styles_ventas.yearButtonText,
                          selectedYear === year
                            ? styles_ventas.yearButtonTextActive
                            : styles_ventas.yearButtonTextInactive,
                        ]}
                      >
                        {year}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Botón Generar Venta */}
            <TouchableOpacity
              onPress={handleGenerateSale}
              style={styles_ventas.generateSaleButton}
            >
              <Svg
                height="18"
                viewBox="0 -960 960 960"
                width="18"
                fill="#ffffff"
              >
                <Path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
              </Svg>
              <Text style={styles_ventas.generateSaleButtonText}>
                Generar Venta
              </Text>
            </TouchableOpacity>
          </View>

          <TablaVentasPendientes
            data={estudiantesConAdeudo}
            query={searchTerm}
            isRefetching={isRefetching}
            onRefresh={handleRefresh}
            onReprint={handleReprint}
            onRowClick={handleOpenPaymentModal}
            selectedYear={selectedYear}
          />
        </>
      )}

      {/* El formulario ahora se renderiza sobre la lista y se anima */}
      {isFormVisible && (
        <Animated.View
          style={[styles_ventas.formOverlay, formContainerStyle]}
        >
          <RegistroVenta
            navigation={navigation}
            onFormClose={handleCloseForm}
          />
        </Animated.View>
      )}

      {/* Modal de detalles del estudiante - Usando el mismo componente que en Estudiantes */}
      <StudentDetailsModal
        visible={paymentModalVisible}
        onClose={() => setPaymentModalVisible(false)}
        student={{
          nombre_estudiante: selectedDebtForPayment?.nombre_alumno,
          grupo: selectedDebtForPayment?.grupo,
        }}
        details={studentDetails}
        loading={processingPayment}
        onMakePayment={handleOpenCoursePaymentModal}
      />

      {/* Modal de abono a curso específico */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={coursePaymentModalVisible}
        onRequestClose={() => setCoursePaymentModalVisible(false)}
      >
        <View style={styles_ventas.modalOverlay}>
          <View style={styles_ventas.modalContent}>
            <Text style={styles_ventas.modalTitle}>Registrar Abono</Text>
            <Text style={styles_ventas.modalText}>
              Estudiante: {selectedDebtForPayment?.nombre_alumno}
            </Text>
            <Text style={styles_ventas.modalText}>
              Curso: {selectedCourseForPayment?.nombre}
            </Text>
            <Text style={styles_ventas.modalTextSmall}>
              Pendiente actual: $
              {selectedCourseForPayment?.pendiente.toLocaleString("es-MX")}
            </Text>

            <View style={styles_ventas.sliderWrapper}>
              <Text style={styles_ventas.paymentAmountValue}>
                ${Math.round(paymentAmount).toLocaleString("es-MX")}
              </Text>

              <Slider
                style={{ width: "100%", height: 40 }}
                minimumValue={0}
                maximumValue={selectedCourseForPayment?.pendiente || 0}
                step={10}
                value={Number(paymentAmount)}
                onSlidingComplete={(val) => setPaymentAmount(val)}
                minimumTrackTintColor="#4f46e5"
                maximumTrackTintColor="#cbd5e1"
                thumbTintColor="#4f46e5"
              />

              <View style={styles_ventas.presetAmountsWrapper}>
                {(() => {
                  const total = selectedCourseForPayment?.pendiente || 0;

                  const roundToNice = (num) => {
                    if (num <= 10) return Math.round(num / 5) * 5;
                    if (num <= 50) return Math.round(num / 10) * 10;
                    if (num <= 100) return Math.round(num / 20) * 20;
                    return Math.round(num / 50) * 50;
                  };

                  const amounts = [
                    roundToNice(total * 0.33),
                    roundToNice(total * 0.66),
                    total,
                  ].filter((val, idx, arr) => arr.indexOf(val) === idx);

                  return amounts.map((amount, idx) => {
                    const isTotal = amount === total;
                    return (
                      <TouchableOpacity
                        key={idx}
                        onPress={() => setPaymentAmount(amount)}
                        style={[
                          styles_ventas.presetAmountButton,
                          paymentAmount === amount
                            ? styles_ventas.presetAmountButtonActive
                            : styles_ventas.presetAmountButtonInactive,
                        ]}
                      >
                        <Text
                          style={[
                            styles_ventas.presetAmountButtonText,
                            paymentAmount === amount
                              ? styles_ventas.presetAmountButtonTextActive
                              : styles_ventas.presetAmountButtonTextInactive,
                          ]}
                        >
                          {isTotal
                            ? "Total"
                            : `$${amount.toLocaleString("es-MX")}`}
                        </Text>
                      </TouchableOpacity>
                    );
                  });
                })()}
              </View>
            </View>

            <View style={styles_ventas.modalActions}>
              <TouchableOpacity
                onPress={() => setCoursePaymentModalVisible(false)}
                style={styles_ventas.buttonCancel}
                disabled={processingPayment}
              >
                <Text style={styles_ventas.buttonCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleProcessPayment}
                style={styles_ventas.buttonConfirm}
                disabled={processingPayment}
              >
                {processingPayment ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles_ventas.buttonConfirmText}>
                    Confirmar
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};


const styles_ventas = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    position: "relative",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    marginLeft: 8,
    fontSize: 16,
    flex: 1,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 8,
  },
  yearFilterWrapper: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  yearFilterScroll: {
    marginLeft: 8,
  },
  yearButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  yearButtonActive: {
    backgroundColor: "#4f46e5", // indigo-600
  },
  yearButtonActiveTodos: {
    backgroundColor: "#9333ea", // purple-600
  },
  yearButtonInactive: {
    backgroundColor: "#f1f5f9", // slate-100
  },
  yearButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  yearButtonTextActive: {
    color: "white",
  },
  yearButtonTextInactive: {
    color: "#475569", // slate-600
  },
  generateSaleButton: {
    backgroundColor: "#0d9488", // teal-600
    padding: 8,
    borderRadius: 9999,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    shadowColor: "#0d9488",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  generateSaleButtonText: {
    color: "white",
    fontWeight: "bold",
    marginLeft: 8,
  },
  formOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: 16,
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 384, // max-w-sm
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b", // slate-800
    marginBottom: 8,
  },
  modalText: {
    color: "#475569", // slate-600
    marginBottom: 8,
  },
  modalTextSmall: {
    color: "#64748b", // slate-500
    fontSize: 14,
    marginBottom: 8,
  },
  paymentAmountValue: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#4f46e5", // indigo-600
    marginBottom: 16,
  },
  sliderWrapper: {
    alignItems: "center",
    marginBottom: 24,
  },
  presetAmountsWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  presetAmountButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    borderWidth: 1,
  },
  presetAmountButtonActive: {
    backgroundColor: "#e0e7ff", // indigo-100
    borderColor: "#6366f1", // indigo-500
  },
  presetAmountButtonInactive: {
    backgroundColor: "white",
    borderColor: "#cbd5e1", // slate-300
  },
  presetAmountButtonText: {
    fontSize: 12,
    fontWeight: "500",
  },
  presetAmountButtonTextActive: {
    color: "#4338ca", // indigo-700
  },
  presetAmountButtonTextInactive: {
    color: "#475569", // slate-600
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "end",
    gap: 12,
  },
  buttonCancel: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f1f5f9", // slate-100
  },
  buttonConfirm: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#4f46e5", // indigo-600
  },
  buttonCancelText: {
    color: "#475569", // slate-600
    fontWeight: "600",
  },
  buttonConfirmText: {
    color: "white",
    fontWeight: "600",
  },
});

const styles_extra = StyleSheet.create({
  dropdownIngresos: {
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
  }
});
// Combinar estilos
Object.assign(styles, styles_extra);

export default SeccionVentas;
