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
  Modal,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import Slider from "@react-native-community/slider";
import { Dropdown } from "react-native-element-dropdown";
import { useFocusEffect } from "@react-navigation/native";
import { supabase } from "../../lib/supabase";
import RegistroEstudiantes from "./RegistroEstudiantes";
import TablaEstudiantes from "./TablaEstudiantes";

const formatStudentRecord = (item) => {
  const transactionDates = Array.isArray(item.transacciones)
    ? item.transacciones
        .map((transaction) => transaction.fecha_transaction)
        .filter(Boolean)
        .sort()
    : [];
  const latestTransactionDate = transactionDates.at(-1) || null;

  return {
    id_estudiante: item.id_alumno,
    nombre_estudiante: item.nombre_alumno,
    grupo: item.grupo,
    estatus_alumno: item.estatus_alumno,
    curso_asignado: item.cursos?.nombre_curso || "Sin curso",
    fecha_inscripcion: latestTransactionDate,
  };
};

const StudentDetailsModal = ({
  visible,
  onClose,
  student,
  details,
  loading,
  onMakePayment, // Nueva prop para manejar el pago
  onDeleteCourse, // Nueva prop para eliminar el registro del curso
}) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl p-6 h-[60%] shadow-2xl">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-2xl font-bold text-slate-800">
              Detalles del Estudiante
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="bg-slate-100 p-2 rounded-full"
            >
              <Svg
                height="24"
                viewBox="0 -960 960 960"
                width="24"
                fill="#64748b"
              >
                <Path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
              </Svg>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color="#6F09EA" />
              <Text className="text-slate-500 mt-4">
                Cargando información...
              </Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="bg-indigo-50 p-4 rounded-xl mb-6 border border-indigo-100">
                <Text className="text-sm text-indigo-600 font-semibold uppercase tracking-wider mb-1">
                  Estudiante
                </Text>
                <Text className="text-2xl font-bold text-indigo-900">
                  {student?.nombre_estudiante}
                </Text>
                <View className="flex-row items-center mt-2">
                  <View className="bg-white px-3 py-1 rounded-full border border-indigo-200 mr-2">
                    <Text className="text-indigo-700 font-medium text-xs">
                      {student?.grupo || "Sin grupo"}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-lg font-bold text-slate-800 mb-3">
                  Resumen Financiero
                </Text>
                <View className="flex-row gap-4">
                  <View className="flex-1 bg-red-50 p-4 rounded-xl border border-red-100">
                    <Text className="text-red-600 font-medium text-xs uppercase">
                      Deuda Total
                    </Text>
                    <Text className="text-2xl font-bold text-red-700 mt-1">
                      ${details?.deudaTotal?.toLocaleString("es-MX") || "0"}
                    </Text>
                  </View>
                  <View className="flex-1 bg-green-50 p-4 rounded-xl border border-green-100">
                    <Text className="text-green-600 font-medium text-xs uppercase">
                      Pagado
                    </Text>
                    <Text className="text-2xl font-bold text-green-700 mt-1">
                      ${details?.pagadoTotal?.toLocaleString("es-MX") || "0"}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="mb-8">
                <Text className="text-lg font-bold text-slate-800 mb-3">
                  Cursos Inscritos
                </Text>
                {details?.cursos?.length > 0 ? (
                  details.cursos.map((curso, index) => (
                    <View
                      key={index}
                      className="bg-white border border-slate-200 p-4 rounded-xl mb-3 flex-row items-center justify-between shadow-sm"
                    >
                      <View className="flex-1">
                        <Text className="font-semibold text-slate-800 text-base">
                          {curso.nombre}
                        </Text>
                        {curso.fecha_transaction &&
                          (() => {
                            // Parsear la fecha localmente para evitar problemas de timezone
                            const [year, month, day] = curso.fecha_transaction
                              .split("T")[0]
                              .split("-")
                              .map(Number);
                            const localDate = new Date(year, month - 1, day);

                            return (
                              <Text className="text-slate-500 text-xs mt-0.5">
                                Fecha de inscripción:{" "}
                                {localDate.toLocaleDateString("es-MX", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </Text>
                            );
                          })()}
                        {curso.pendiente > 0 ? (
                          <Text className="text-red-500 text-sm mt-1 font-medium">
                            Pendiente: $
                            {curso.pendiente.toLocaleString("es-MX")}
                          </Text>
                        ) : (
                          <Text className="text-green-600 text-sm mt-1 font-medium">
                            Pagado
                          </Text>
                        )}
                      </View>
                      {curso.pendiente > 0 && (
                        <View className="flex-row items-center gap-2">
                          <TouchableOpacity
                            onPress={() => onMakePayment(curso)}
                            className="bg-indigo-100 px-4 py-2 rounded-full"
                          >
                            <Text className="text-indigo-700 font-bold text-sm">
                              Abonar
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() =>
                              onDeleteCourse && onDeleteCourse(curso)
                            }
                            className="bg-red-100 p-2 rounded-full"
                          >
                            <Svg
                              height="18"
                              viewBox="0 -960 960 960"
                              width="18"
                              fill="#dc2626"
                            >
                              <Path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                            </Svg>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  ))
                ) : (
                  <Text className="text-slate-500 italic">
                    No hay cursos registrados.
                  </Text>
                )}
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};


const ScreenEstudiantes = ({ navigation }) => {
  const [estudiantes, setEstudiantes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormVisible, setIsFormVisible] = useState(false);
  const formAnimation = useRef(new Animated.Value(0)).current;

  // Estados para el modal de detalles
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Estados para el modal de abono
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [selectedCourseForPayment, setSelectedCourseForPayment] =
    useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  // Estado para el filtro de estatus
  const [showOnlyActive, setShowOnlyActive] = useState(true);
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");

  const { height } = useWindowDimensions();

  const yearOptions = React.useMemo(() => {
    const years = [
      ...new Set(
        estudiantes
          .map((student) => student.fecha_inscripcion?.split("T")[0]?.split("-")[0])
          .filter(Boolean),
      ),
    ].sort((a, b) => Number(b) - Number(a));

    return [
      { label: "Todos los anos", value: "all" },
      ...years.map((year) => ({ label: year, value: year })),
    ];
  }, [estudiantes]);

  const monthOptions = React.useMemo(
    () => [
      { label: "Todos los meses", value: "all" },
      { label: "Enero", value: "01" },
      { label: "Febrero", value: "02" },
      { label: "Marzo", value: "03" },
      { label: "Abril", value: "04" },
      { label: "Mayo", value: "05" },
      { label: "Junio", value: "06" },
      { label: "Julio", value: "07" },
      { label: "Agosto", value: "08" },
      { label: "Septiembre", value: "09" },
      { label: "Octubre", value: "10" },
      { label: "Noviembre", value: "11" },
      { label: "Diciembre", value: "12" },
    ],
    [],
  );

  const handleRefresh = async () => {
    if (isRefetching || loading) return;
    setIsRefetching(true);
    const { data, error } = await supabase
      .from("alumnos")
      .select(
        `
        id_alumno,
        nombre_alumno,
        grupo,
        estatus_alumno,
        cursos (nombre_curso),
        transacciones (fecha_transaction)
      `,
      )
      .order("id_alumno", { ascending: false });

    if (!error && data) {
      setEstudiantes(data.map(formatStudentRecord));
    }
    setTimeout(() => setIsRefetching(false), 300);
  };

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const fetchEstudiantes = async () => {
        if (isMounted) {
          if (estudiantes.length > 0) setIsRefetching(true);
          else setLoading(true);
        }

        const { data, error } = await supabase
          .from("alumnos")
          .select(
            `
            id_alumno,
            nombre_alumno,
            grupo,
            estatus_alumno,
            cursos (nombre_curso),
            transacciones (fecha_transaction)
          `,
          )
          .order("id_alumno", { ascending: false });

        if (isMounted) {
          if (!error && data) {
            setEstudiantes(data.map(formatStudentRecord));
          }
          setLoading(false);
          setIsRefetching(false);
        }
      };

      fetchEstudiantes();

      return () => {
        isMounted = false;
      };
    }, []),
  );

  const handleDelete = (id) => {
    Alert.alert(
      "Confirmar eliminación",
      "¿Estás seguro de que quieres eliminar este estudiante?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("alumnos")
              .delete()
              .eq("id_alumno", id);
            if (error)
              Alert.alert("Error", "No se pudo eliminar el estudiante.");
            else handleRefresh();
          },
        },
      ],
    );
  };

  const handleEdit = (estudiante) => {
    console.log("Editando estudiante:", estudiante);
    // Aquí iría la lógica para mostrar el formulario de edición
  };

  const handleAdd = () => {
    setIsFormVisible(true);
    Animated.timing(formAnimation, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const handleCloseForm = () => {
    Animated.timing(formAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsFormVisible(false);
      handleRefresh(); // Actualizar la lista después de cerrar
    });
  };

  const handleOpenPaymentModal = (curso) => {
    setSelectedCourseForPayment(curso);
    setPaymentAmount(0); // Inicializamos en 0
    setPaymentModalVisible(true);
  };

  const handleDeleteCourse = (curso) => {
    Alert.alert(
      "Eliminar registro",
      `¿Estás seguro de que deseas eliminar todas las transacciones del curso "${curso.nombre}" para este estudiante? Esta acción no se puede deshacer.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("transacciones")
                .delete()
                .eq("alumno_id", selectedStudent.id_estudiante)
                .eq("curso_id", curso.id);
              if (error) throw error;
              Alert.alert("Listo", "El registro del curso ha sido eliminado.");
              // Recargar los detalles del estudiante
              handleViewDetails(selectedStudent);
            } catch (err) {
              console.error("Error deleting course record:", err);
              Alert.alert(
                "Error",
                "No se pudo eliminar el registro del curso.",
              );
            }
          },
        },
      ],
    );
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
      // 1. Buscar las transacciones pendientes para este estudiante y curso
      const { data: transactions, error: fetchError } = await supabase
        .from("transacciones")
        .select("*")
        .eq("alumno_id", selectedStudent.id_estudiante)
        .eq("curso_id", selectedCourseForPayment.id)
        .gt("pendiente", 0)
        .order("fecha_transaction", { ascending: true }); // Pagamos las más antiguas primero

      if (fetchError) throw fetchError;

      let remainingPayment = amount;
      const abonos = []; // Array para registrar los abonos

      // 2. Iterar y actualizar transacciones
      for (const transaction of transactions) {
        if (remainingPayment <= 0) break;

        const paymentForThisTransaction = Math.min(
          remainingPayment,
          transaction.pendiente,
        );
        const newPendiente = transaction.pendiente - paymentForThisTransaction;

        // Actualizar pendiente en transacciones
        const { error: updateError } = await supabase
          .from("transacciones")
          .update({ pendiente: newPendiente })
          .eq("id_transaccion", transaction.id_transaccion);

        if (updateError) throw updateError;

        // Guardar info del abono para registrarlo en ingresos
        abonos.push({
          monto: paymentForThisTransaction,
          id_transaccion: transaction.id_transaccion,
        });

        remainingPayment -= paymentForThisTransaction;
      }

      // 3. Registrar el abono total en la tabla de ingresos
      const { error: ingresoError } = await supabase.from("ingresos").insert([
        {
          fecha_ingreso: new Date().toISOString().split("T")[0],
          monto_ingreso: amount,
          nombre_ingreso: selectedCourseForPayment.nombre,
          desc_ingreso: selectedStudent.nombre_estudiante,
        },
      ]);

      if (ingresoError) throw ingresoError;

      Alert.alert("Éxito", "Abono registrado correctamente.");
      setPaymentModalVisible(false);
      // Recargar detalles
      handleViewDetails(selectedStudent);
    } catch (error) {
      console.error("Error processing payment:", error);
      Alert.alert("Error", "Hubo un problema al procesar el abono.");
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleViewDetails = async (estudiante) => {
    setSelectedStudent(estudiante);
    setLoadingDetails(true);

    try {
      const { data, error } = await supabase
        .from("transacciones")
        .select(
          `
          pendiente,
          total,
          anticipo,
          curso_id,
          fecha_transaction,
          cursos (nombre_curso)
        `,
        )
        .eq("alumno_id", estudiante.id_estudiante);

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
              fecha_transaction: t.fecha_transaction, // Guardar la primera fecha
            });
          }
          // Sumamos pendiente por curso si hay múltiples transacciones para el mismo curso
          const curso = cursosMap.get(t.curso_id);
          curso.pendiente += t.pendiente || 0;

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

      // Solo abrir el modal si todo salió bien
      setDetailsModalVisible(true);
    } catch (err) {
      console.error("Error fetching student details:", err);
      Alert.alert(
        "Error",
        "No se pudieron cargar los detalles del estudiante.",
      );
      // No abrir el modal si hay error
      setDetailsModalVisible(false);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleStatusChange = async (estudiante) => {
    const nuevoEstatus = !estudiante.estatus_alumno;
    const estatusTexto = nuevoEstatus ? "activo" : "inactivo";

    Alert.alert(
      "Cambiar Estatus",
      `¿Deseas marcar a ${estudiante.nombre_estudiante} como ${estatusTexto}?`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("alumnos")
                .update({ estatus_alumno: nuevoEstatus })
                .eq("id_alumno", estudiante.id_estudiante);

              if (error) throw error;

              Alert.alert(
                "Éxito",
                `El estudiante ha sido marcado como ${estatusTexto}.`,
              );

              // Refrescar la lista
              handleRefresh();
            } catch (error) {
              console.error("Error updating student status:", error);
              Alert.alert(
                "Error",
                "No se pudo actualizar el estatus del estudiante.",
              );
            }
          },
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
    <View className="flex-1 bg-slate-50">
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#6F09EA" />
        </View>
      ) : (
        <>
          <View className="flex-row items-center justify-between p-4">
            <View className="flex-row items-center bg-white border border-slate-300 rounded-full px-3 py-1 shadow-sm">
              <Svg
                height="20"
                viewBox="0 -960 960 960"
                width="20"
                fill="#9ca3af"
              >
                <Path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" />
              </Svg>
              <TextInput
                placeholder="Buscar estudiante..."
                value={searchTerm}
                onChangeText={setSearchTerm}
                className="ml-2 text-base"
              />
            </View>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setShowOnlyActive(!showOnlyActive)}
                className={`p-2 rounded-full shadow-md flex-row items-center px-4 ${showOnlyActive
                    ? "bg-green-600 shadow-green-600/30"
                    : "bg-slate-500 shadow-slate-500/30"
                  }`}
              >
                <Svg
                  height="18"
                  viewBox="0 -960 960 960"
                  width="18"
                  fill="#ffffff"
                >
                  <Path d="M440-120v-240h80v80h320v80H520v80h-80Zm-320-80v-80h240v80H120Zm160-160v-80H120v-80h160v-80h80v240h-80Zm160-80v-80h400v80H440Zm160-160v-240h80v80h160v80H680v80h-80Zm-480-80v-80h400v80H120Z" />
                </Svg>
                <Text className="text-white font-bold ml-2">
                  {showOnlyActive ? "Solo Activos" : "Todos"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAdd}
                className="bg-indigo-600 p-2 rounded-full shadow-md shadow-indigo-600/30 flex-row items-center px-4"
              >
                <Svg
                  height="18"
                  viewBox="0 -960 960 960"
                  width="18"
                  fill="#ffffff"
                >
                  <Path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
                </Svg>
                <Text className="text-white font-bold ml-2">
                  Agregar Estudiante
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View className="px-4 pb-4 flex-row gap-3">
            <View className="flex-1">
              <Dropdown
                style={{
                  height: 44,
                  backgroundColor: "white",
                  borderColor: "#cbd5e1",
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                }}
                data={yearOptions}
                labelField="label"
                valueField="value"
                placeholder="Filtrar por ano"
                value={selectedYear}
                onChange={(item) => setSelectedYear(item.value)}
              />
            </View>
            <View className="flex-1">
              <Dropdown
                style={{
                  height: 44,
                  backgroundColor: "white",
                  borderColor: "#cbd5e1",
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                }}
                data={monthOptions}
                labelField="label"
                valueField="value"
                placeholder="Filtrar por mes"
                value={selectedMonth}
                onChange={(item) => setSelectedMonth(item.value)}
              />
            </View>
          </View>

          <TablaEstudiantes
            data={estudiantes}
            query={searchTerm}
            isRefetching={isRefetching}
            onRefresh={handleRefresh}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onViewDetails={handleViewDetails}
            onStatusChange={handleStatusChange}
            showOnlyActive={showOnlyActive}
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
          />
        </>
      )}
      {isFormVisible && (
        <Animated.View
          style={[StyleSheet.absoluteFill, formContainerStyle]}
          className="absolute inset-0 z-10 bg-slate-50"
        >
          <RegistroEstudiantes
            navigation={navigation}
            onFormClose={handleCloseForm}
          />
        </Animated.View>
      )}

      <StudentDetailsModal
        visible={detailsModalVisible}
        onClose={() => setDetailsModalVisible(false)}
        student={selectedStudent}
        details={studentDetails}
        loading={loadingDetails}
        onMakePayment={handleOpenPaymentModal}
        onDeleteCourse={handleDeleteCourse}
      />

      {/* Modal simple para ingresar abono */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={paymentModalVisible}
        onRequestClose={() => setPaymentModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 px-4">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <Text className="text-xl font-bold text-slate-800 mb-2">
              Registrar Abono
            </Text>
            <Text className="text-slate-600 mb-4">
              Curso: {selectedCourseForPayment?.nombre}
            </Text>
            <Text className="text-slate-500 text-sm mb-2">
              Pendiente actual: $
              {selectedCourseForPayment?.pendiente.toLocaleString("es-MX")}
            </Text>

            <View className="items-center mb-6">
              <Text className="text-4xl font-bold text-indigo-600 mb-4">
                ${Math.round(paymentAmount).toLocaleString("es-MX")}
              </Text>

              <Slider
                style={{ width: "100%", height: 40 }}
                minimumValue={0}
                maximumValue={selectedCourseForPayment?.pendiente || 0}
                step={10} // Pasos de $10
                value={Number(paymentAmount)}
                onSlidingComplete={(val) => setPaymentAmount(val)}
                minimumTrackTintColor="#4f46e5"
                maximumTrackTintColor="#cbd5e1"
                thumbTintColor="#4f46e5"
              />

              <View className="flex-row flex-wrap justify-center gap-2 mt-4">
                {(() => {
                  const total = selectedCourseForPayment?.pendiente || 0;

                  // Función para redondear al múltiplo de 5 o 10 más cercano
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
                  ].filter((val, idx, arr) => arr.indexOf(val) === idx); // Eliminar duplicados

                  return amounts.map((amount, idx) => {
                    const isTotal = amount === total;
                    return (
                      <TouchableOpacity
                        key={idx}
                        onPress={() => setPaymentAmount(amount)}
                        className={`px-3 py-1 rounded-full border ${paymentAmount === amount
                            ? "bg-indigo-100 border-indigo-500"
                            : "bg-white border-slate-300"
                          }`}
                      >
                        <Text
                          className={`text-xs font-medium ${paymentAmount === amount
                              ? "text-indigo-700"
                              : "text-slate-600"
                            }`}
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

            <View className="flex-row justify-end gap-3">
              <TouchableOpacity
                onPress={() => setPaymentModalVisible(false)}
                className="px-4 py-2 rounded-lg bg-slate-100"
                disabled={processingPayment}
              >
                <Text className="text-slate-600 font-semibold">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleProcessPayment}
                className="px-4 py-2 rounded-lg bg-indigo-600"
                disabled={processingPayment}
              >
                {processingPayment ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white font-semibold">Confirmar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};


export default ScreenEstudiantes;
