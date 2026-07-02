import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  ActivityIndicator,
  Alert,
  Switch,
  RefreshControl,
  useWindowDimensions,
  StyleSheet,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { Calendar, LocaleConfig } from "react-native-calendars";
import { useFocusEffect } from "@react-navigation/native";
import { supabase } from "../../lib/supabase";

LocaleConfig.locales["es"] = {
  monthNames: [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ],
  monthNamesShort: [
    "Ene.", "Feb.", "Mar.", "Abr.", "May.", "Jun.",
    "Jul.", "Ago.", "Sep.", "Oct.", "Nov.", "Dic.",
  ],
  dayNames: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
  dayNamesShort: ["Dom.", "Lun.", "Mar.", "Mié.", "Jue.", "Vie.", "Sáb."],
  today: "Hoy",
};
LocaleConfig.defaultLocale = "es";

const ScreenCalendario = ({ navigation, route }) => {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  });
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);

  // --- Constante para el ancho del calendario ---
  const CALENDAR_WIDTH = 400;
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  // --- Estados para el modal de inputs en landscape ---
  const [modalInputVisible, setModalInputVisible] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [fieldLabel, setFieldLabel] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [inputProps, setInputProps] = useState({});

  // --- Estados para el modal de eventos ---
  const [isAddingEvent, setIsAddingEvent] = useState(false); // Controla la vista del formulario
  const [refreshing, setRefreshing] = useState(false); // Estado para el pull-to-refresh
  const [editingEventId, setEditingEventId] = useState(null); // ID del evento en edición
  const [newEvent, setNewEvent] = useState({
    nombre: "",
    descripcion: "",
    hora: "09",
    minutos: "00",
  });
  const [dateParts, setDateParts] = useState({ day: "", month: "", year: "" });
  const [isDateEditable, setIsDateEditable] = useState(false);
  const [isTimeEditable, setIsTimeEditable] = useState(false);
  const [showPastEvents, setShowPastEvents] = useState(false);
  const [eventSearchQuery, setEventSearchQuery] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("all"); // "all", "event", "egreso"

  // Filtrar eventos según el toggle de eventos pasados, tipo y búsqueda
  const visibleEvents = useMemo(() => {
    let filtered = allEvents;

    if (!showPastEvents) {
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Resetear hora para comparar solo fechas
      filtered = filtered.filter((evento) => {
        if (!evento.fechayhora_evento) return true; // Si no tiene fecha, mostrarlo por si acaso
        const eventDate = new Date(evento.fechayhora_evento);
        return eventDate >= today;
      });
    }

    if (eventTypeFilter !== "all") {
      filtered = filtered.filter((evento) => {
        if (eventTypeFilter === "egreso") return evento.tipo === "egreso";
        if (eventTypeFilter === "event") return evento.tipo !== "egreso";
        return true;
      });
    }

    if (eventSearchQuery.trim() !== "") {
      const query = eventSearchQuery.toLowerCase().trim();
      filtered = filtered.filter((evento) => {
        const nombre = (evento.nombre_evento || "").toLowerCase();
        const detalles = (evento.detalles_evento || "").toLowerCase();
        return nombre.includes(query) || detalles.includes(query);
      });
    }

    return filtered;
  }, [allEvents, showPastEvents, eventTypeFilter, eventSearchQuery]);

  const monthInputRef = useRef(null);
  const yearInputRef = useRef(null);

  // Efecto para sincronizar los inputs de fecha cuando cambia la fecha del calendario
  useEffect(() => {
    if (selectedDate) {
      const [year, month, day] = selectedDate.split("-");
      // Solo actualiza si los valores son diferentes para evitar un bucle
      if (
        dateParts.year !== year ||
        dateParts.month !== month ||
        dateParts.day !== day
      ) {
        setDateParts({ year, month, day });
      }
    }
  }, [selectedDate]);
  // Efecto para sincronizar el input de fecha con el estado del calendario
  useEffect(() => {
    const { day, month, year } = dateParts;
    // Solo proceder si tenemos una fecha completa y válida
    if (day.length === 2 && month.length === 2 && year.length === 4) {
      const newDateString = `${year}-${month}-${day}`;
      // Validar que la fecha construida sea una fecha real (evita ej. 31/02/2024)
      const d = new Date(newDateString);
      if (d && d.toISOString().slice(0, 10) === newDateString) {
        // Solo actualiza si la fecha es diferente para evitar bucles infinitos
        if (newDateString !== selectedDate) {
          setSelectedDate(newDateString);
        }
      }
    }
  }, [dateParts]); // Se ejecuta cada vez que cambia la fecha en los inputs

  const handleDatePartChange = (part, value) => {
    const numericValue = value.replace(/[^\d]/g, "");
    let newParts = { ...dateParts, [part]: numericValue };

    // Validaciones y auto-focus
    if (part === "day") {
      if (parseInt(numericValue, 10) > 31) newParts.day = "31";
      if (numericValue.length === 2) monthInputRef.current?.focus();
    }
    if (part === "month") {
      if (parseInt(numericValue, 10) > 12) newParts.month = "12";
      if (numericValue.length === 2) yearInputRef.current?.focus();
    }
    if (part === "year" && numericValue.length === 4) {
      Keyboard.dismiss();
    }

    setDateParts(newParts);
  };

  const handleInputPress = (field, label, value, props = {}) => {
    setEditingField(field);
    setFieldLabel(label);
    setCurrentValue(value);
    setInputProps(props);
    setModalInputVisible(true);
  };

  const openAddEventForm = () => {
    // Captura la hora y minutos actuales al abrir el modal
    const now = new Date();
    const currentHour = String(now.getHours()).padStart(2, "0");
    const currentMinutes = now.getMinutes();

    // Redondea los minutos al intervalo de 15 más cercano (00, 15, 30, 45)
    let closestMinute = "00";
    if (currentMinutes >= 45) {
      closestMinute = "45";
    } else if (currentMinutes >= 30) {
      closestMinute = "30";
    } else if (currentMinutes >= 15) {
      closestMinute = "15";
    }

    // Al abrir el modal, poblamos la fecha con la seleccionada en el calendario
    const parts = selectedDate.split("-");
    setDateParts({ year: parts[0], month: parts[1], day: parts[2] });
    setIsDateEditable(false); // La fecha no es editable por defecto
    setIsTimeEditable(false); // La hora tampoco es editable por defecto
    setNewEvent({
      nombre: "",
      descripcion: "",
      hora: currentHour,
      minutos: closestMinute,
    });
    setEditingEventId(null);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    setIsAddingEvent(true); // Muestra el formulario en línea
  };

  const handleSaveEvent = () => {
    submitEvento();
  };

  const handleCancelEvent = () => {
    // Simplemente oculta el formulario sin guardar
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    setIsAddingEvent(false);
    setEditingEventId(null);
    setNewEvent({
      nombre: "",
      descripcion: "",
      hora: "09",
      minutos: "00",
    });
    handleRefresh(); // Refrescar datos al cerrar el formulario
  };

  const handleEditEvent = (evento) => {
    // Parsear el timestamp en formato local
    // Formato esperado: "YYYY-MM-DD HH:MM:SS" o "YYYY-MM-DDTHH:MM:SS"
    const timestampStr = evento.fechayhora_evento
      .replace("T", " ")
      .split(".")[0];
    const [datePart, timePart] = timestampStr.split(" ");
    const [year, month, day] = datePart.split("-");

    let hours = "09",
      minutes = "00";
    if (timePart) {
      const [h, m] = timePart.split(":");
      hours = h.padStart(2, "0");
      minutes = m.padStart(2, "0");
    }

    setNewEvent({
      nombre: evento.nombre_evento,
      descripcion: evento.detalles_evento,
      hora: hours,
      minutos: minutes,
    });

    setDateParts({ year, month, day });
    setSelectedDate(`${year}-${month}-${day}`);
    setEditingEventId(evento.id_evento);
    setIsAddingEvent(true);
  };

  const calendarRef = useRef(null);

  // Función para volver al día y mes actual
  const goToToday = () => {
    const todayDate = new Date();
    const year = todayDate.getFullYear();
    const month = String(todayDate.getMonth() + 1).padStart(2, "0");
    const day = String(todayDate.getDate()).padStart(2, "0");
    const today = `${year}-${month}-${day}`;
    setSelectedDate(today);
  };

  LocaleConfig.locales["es"] = {
    monthNames: [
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
    ],
    monthNamesShort: [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ],
    dayNames: [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
    ],
    dayNamesShort: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"],
    dayNamesMin: ["D", "L", "M", "X", "J", "V", "S"],
    today: "Hoy",
    now: "Ahora",
    am: "AM",
    pm: "PM",
  };

  LocaleConfig.defaultLocale = "es";

  // Objeto para marcar la fecha seleccionada
  // Objeto para marcar la fecha seleccionada y fechas con eventos
  const markedDates = useMemo(() => {
    const marks = {
      [selectedDate]: {
        selected: true,
        selectedColor: "#6F09EA",
        disableTouchEvent: true,
      },
    };

    allEvents.forEach((event) => {
      if (event.fechayhora_evento) {
        const dateKey = event.fechayhora_evento.split("T")[0];
        // Si la fecha ya está marcada como seleccionada, no la sobrescribimos, pero podríamos añadir dots
        if (dateKey !== selectedDate) {
          marks[dateKey] = {
            marked: true,
            dotColor: event.tipo === "egreso" ? "#f59e0b" : "#6F09EA", // Naranja para egresos, Morado para eventos
          };
        }
      }
    });

    return marks;
  }, [selectedDate, allEvents]);

  async function submitEvento() {
    // Validar que el nombre no esté vacío
    if (!newEvent.nombre.trim()) {
      Alert.alert("Error", "El nombre del evento es obligatorio");
      return;
    }

    // Parsear la fecha seleccionada
    const [year, month, day] = selectedDate.split("-").map(Number);
    const hora = parseInt(newEvent.hora, 10);
    const minutos = parseInt(newEvent.minutos, 10);

    // Crear un objeto Date en hora local
    const fechaLocal = new Date(year, month - 1, day, hora, minutos, 0);

    // Formatear como timestamp para PostgreSQL en formato local
    // PostgreSQL espera formato: YYYY-MM-DD HH:MM:SS
    const yearStr = fechaLocal.getFullYear();
    const monthStr = String(fechaLocal.getMonth() + 1).padStart(2, "0");
    const dayStr = String(fechaLocal.getDate()).padStart(2, "0");
    const horaStr = String(fechaLocal.getHours()).padStart(2, "0");
    const minutosStr = String(fechaLocal.getMinutes()).padStart(2, "0");
    const segundosStr = String(fechaLocal.getSeconds()).padStart(2, "0");

    const fechaCompleta = `${yearStr}-${monthStr}-${dayStr} ${horaStr}:${minutosStr}:${segundosStr}`;

    let error;

    if (editingEventId) {
      // Actualizar
      const { error: updateError } = await supabase
        .from("eventos_calendario")
        .update({
          nombre_evento: newEvent.nombre,
          detalles_evento: newEvent.descripcion,
          fechayhora_evento: fechaCompleta,
        })
        .eq("id_evento", editingEventId);
      error = updateError;
    } else {
      // Insertar
      const { error: insertError } = await supabase
        .from("eventos_calendario")
        .insert([
          {
            nombre_evento: newEvent.nombre,
            detalles_evento: newEvent.descripcion,
            fechayhora_evento: fechaCompleta,
          },
        ]);
      error = insertError;
    }

    if (error) {
      Alert.alert(
        "Error",
        `No pudo ${editingEventId ? "actualizarse" : "crearse"} el evento`,
      );
    } else {
      setIsAddingEvent(false);
      setEditingEventId(null);
      setNewEvent({ nombre: "", descripcion: "", hora: "09", minutos: "00" });
      handleRefresh();

      Alert.alert(
        "Éxito",
        `Evento ${editingEventId ? "actualizado" : "creado"} correctamente`,
      );
    }
  }

  const handleRefresh = async () => {
    if (isRefetching || loading) return;
    setIsRefetching(true);
    await fetchEvento();
    setTimeout(() => setIsRefetching(false), 300);
  };

  async function fetchEvento() {
    try {
      // 1. Fetch eventos normales del calendario
      const { data: eventos, error: errorEventos } = await supabase
        .from("eventos_calendario")
        .select("*")
        .order("fechayhora_evento", { ascending: true });

      if (errorEventos) {
        console.error("Error fetching events:", errorEventos);
        Alert.alert("Error", "No se pudieron cargar los eventos");
        return;
      }

      // 2. Fetch egresos pendientes
      const { data: egresos, error: errorEgresos } = await supabase
        .from("egresos")
        .select("*")
        .eq("estado", "pendiente");

      if (errorEgresos) {
        console.error("Error fetching pending expenses:", errorEgresos);
      }

      // 3. Formatear egresos como eventos
      const egresosComoEventos = (egresos || []).map((egreso) => ({
        id_evento: `egreso-${egreso.id}`, // ID único con prefijo
        nombre_evento: `Pago Recurrente: ${egreso.nombre_egreso}`,
        detalles_evento: `Monto: $${egreso.monto_egreso} - ${egreso.desc_egreso}`,
        fechayhora_evento: `${egreso.fecha_egreso}T09:00:00`, // Asumimos 9 AM por defecto para visualización
        tipo: "egreso", // Identificador para lógica de UI
        originalData: egreso, // Guardamos datos originales por si acaso
      }));

      // 4. Combinar y ordenar ambos tipos
      const todos = [...(eventos || []), ...egresosComoEventos].sort((a, b) => {
        const dateA = new Date(a.fechayhora_evento);
        const dateB = new Date(b.fechayhora_evento);
        return dateB - dateA;
      });

      setAllEvents(todos);
    } catch (err) {
      console.error("Unexpected error in fetchEvento:", err);
    } finally {
      setRefreshing(false);
      setLoading(false);
      setIsRefetching(false);
    }
  }

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    handleRefresh();
  }, []);

  const handleDeleteEvent = (id) => {
    Alert.alert(
      "Eliminar Evento",
      "¿Estás seguro de que quieres eliminar este evento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("eventos_calendario")
              .delete()
              .eq("id_evento", id);

            if (error) {
              Alert.alert("Error", "No se pudo eliminar el evento");
              console.error(error);
            } else {
              handleRefresh(); // Recargar la lista
            }
          },
        },
      ],
    );
  };

  useFocusEffect(
    useCallback(() => {
      const loadEvents = async () => {
        if (allEvents.length > 0) {
          setIsRefetching(true);
        } else {
          setLoading(true);
        }
        await fetchEvento();
      };
      loadEvents();
    }, []),
  );

  return (
    <TouchableWithoutFeedback
      onPress={Platform.OS !== "web" ? Keyboard.dismiss : ""}
    >
      <View
        className={`flex-1 lg:flex-row gap-6 p-4 lg:items-stretch`} // Usamos clases lg: para responsividad en web/tablets
      >
        {/* Contenedor del Calendario */}
        <View
          id="contendor-calendario"
          className={`flex items-center ${isLandscape ? "" : "w-full"}`}
        >
          <View
            className={`bg-white rounded-xl shadow-sm border ${isLandscape ? "h-full" : ""} border-slate-200 p-4`}
            style={{
              width: CALENDAR_WIDTH,
            }}
          >
            <Calendar
              // Props para el calendario
              ref={calendarRef}
              current={selectedDate} // Controlamos el mes visible con 'current'
              onDayPress={(day) => setSelectedDate(day.dateString)}
              markedDates={markedDates}
              enableSwipeMonths={true}
              showSixWeeks
              style={{
                // El estilo ahora es más limpio, controlado por el contenedor
                backgroundColor: "transparent",
              }}
              theme={{
                // Tema visual del calendario
                calendarBackground: "transparent",
                textSectionTitleColor: "#64748b",
                selectedDayBackgroundColor: "#6F09EA",
                selectedDayTextColor: "#ffffff",
                todayTextColor: "#6F09EA",
                dayTextColor: "#1e293b",
                textDisabledColor: "#9ca3af",
                arrowColor: "#6F09EA",
                monthTextColor: "#1e293b",
                textDayFontWeight: "500",
                textMonthFontWeight: "bold",
                textDayHeaderFontWeight: "600",
                textDayFontSize: 16,
                textMonthFontSize: 18,
                textDayHeaderFontSize: 14,
              }}
              renderHeader={(date) => {
                const month = date.toString("MMMM yyyy");
                return (
                  <View className="flex-row justify-center relative px-10">
                    {/* El título del mes se centra automáticamente */}
                    <Text className="text-lg font-bold text-slate-800 capitalize">
                      {month}
                    </Text>
                    {/* Botón "Hoy" con posicionamiento absoluto */}
                    <TouchableOpacity
                      onPress={goToToday}
                      className="bg-indigo-100 px-3 py-1 rounded-full absolute"
                      style={{ top: 0, right: -30 }}
                    >
                      <Text className="font-bold text-sm text-indigo-600">
                        Hoy
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              }}
            />
          </View>
        </View>

        {/* Contenedor de Eventos */}
        <View style={{ flex: 1 }}>
          <View className="bg-white rounded-xl w-full h-full shadow-sm border border-slate-200 p-4">
            {/* Cabecera de la sección de eventos */}
            <View
              className={`flex-row justify-between items-center border-b border-slate-200 pb-3 mb-4`}
            >
              <Text className="text-lg font-bold text-slate-800">
                Próximos eventos
              </Text>
              <TouchableOpacity
                onPress={isAddingEvent ? handleCancelEvent : openAddEventForm}
                className={`bg-indigo-600 p-2 rounded-full shadow-md shadow-indigo-600/30 flex-row items-center ${isAddingEvent ? "px-2" : "px-3"}`}
              >
                {isAddingEvent ? (
                  <Svg
                    height="18"
                    viewBox="0 -960 960 960"
                    width="18"
                    fill="#ffffff"
                  >
                    <Path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
                  </Svg>
                ) : (
                  <>
                    <Svg
                      height="16"
                      viewBox="0 -960 960 960"
                      width="16"
                      fill="#ffffff"
                    >
                      <Path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
                    </Svg>
                    <Text className="text-white font-bold ml-2 text-sm">
                      Agregar
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Filtros de búsqueda y tipo */}
            {!isAddingEvent && (
              <View className="mb-4">
                <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-full px-3 py-1.5 shadow-sm mb-3">
                  <Svg height="16" viewBox="0 -960 960 960" width="16" fill="#9ca3af">
                    <Path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" />
                  </Svg>
                  <TextInput
                    placeholder="Buscar actividad..."
                    value={eventSearchQuery}
                    onChangeText={setEventSearchQuery}
                    className="ml-2 text-sm flex-1 p-0 py-0.5"
                  />
                  {eventSearchQuery !== "" && (
                    <TouchableOpacity onPress={() => setEventSearchQuery("")}>
                      <Svg height="16" viewBox="0 -960 960 960" width="16" fill="#9ca3af">
                        <Path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
                      </Svg>
                    </TouchableOpacity>
                  )}
                </View>

                <View className="flex-row items-center justify-between">
                  {/* Botones de filtro de tipo */}
                  <View className="flex-row gap-x-2">
                    {["all", "event", "egreso"].map((type) => {
                      const label = type === "all" ? "Todos" : type === "event" ? "Eventos" : "Pagos";
                      const isSelected = eventTypeFilter === type;
                      return (
                        <TouchableOpacity
                          key={type}
                          onPress={() => setEventTypeFilter(type)}
                          style={{
                            backgroundColor: isSelected ? "#6F09EA" : "#f1f5f9",
                            borderRadius: 20,
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                          }}
                        >
                          <Text
                            style={{
                              color: isSelected ? "#ffffff" : "#475569",
                              fontSize: 12,
                              fontWeight: "bold",
                            }}
                          >
                            {label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Toggle para mostrar/ocultar eventos pasados */}
                  <View className="flex-row items-center">
                    <Text className="text-xs text-slate-500 mr-2">
                      Pasados
                    </Text>
                    <Switch
                      trackColor={{ false: "#e2e8f0", true: "#c7d2fe" }}
                      thumbColor={showPastEvents ? "#6366f1" : "#f1f5f9"}
                      ios_backgroundColor="#e2e8f0"
                      onValueChange={setShowPastEvents}
                      value={showPastEvents}
                      style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
                    />
                  </View>
                </View>
              </View>
            )}

            {isAddingEvent ? (
              // --- FORMULARIO PARA AGREGAR EVENTO ---
              <ScrollView className="p-2">
                <Text className="text-xl font-bold mb-4 text-slate-800">
                  {editingEventId ? "Editar Evento" : "Agregar Evento"}
                </Text>

                {/* Campo Nombre del Evento */}
                <View className="mb-4">
                  <View className="flex-row items-center mb-1">
                    <Text className="text-sm font-semibold text-slate-700">
                      Nombre del Evento
                    </Text>
                    <Text className="text-red-500 ml-1">*</Text>
                  </View>
                  <TextInput
                    className="border border-slate-300 rounded-xl px-4 py-3 text-slate-900 bg-white"
                    placeholder="Ej. Reunión de equipo"
                    value={newEvent.nombre}
                    onChangeText={(text) =>
                      setNewEvent((prev) => ({ ...prev, nombre: text }))
                    }
                  />
                </View>

                {/* Campo de Fecha */}
                <View className="mb-4">
                  <View className="flex-row items-center mb-1">
                    <Text className="text-sm font-semibold text-slate-700">
                      Fecha del Evento
                    </Text>
                    <TouchableOpacity
                      onPress={() => setIsDateEditable(!isDateEditable)}
                      className="ml-2 p-1 rounded-full bg-slate-200"
                    >
                      <Svg
                        height="14"
                        viewBox="0 -960 960 960"
                        width="14"
                        fill="#475569"
                      >
                        <Path d="M200-200h56l345-345-56-56-345 345v56Zm572-403L602-771l56-56q23-23 56.5-23t56.5 23l56 56q23 23 23 56.5T849-602l-57 57Zm-58 59L290-120H120v-170l424-424 170 170Z" />
                      </Svg>
                    </TouchableOpacity>
                  </View>
                  <View
                    className={`flex-row items-center border border-slate-300 rounded-xl p-1 ${isDateEditable ? "bg-white" : "bg-slate-100 opacity-70"}`}
                  >
                    <TextInput
                      style={styles_registro_venta.dateInput}
                      placeholder="DD"
                      value={dateParts.day}
                      editable={isDateEditable}
                      onChangeText={(text) => handleDatePartChange("day", text)}
                      keyboardType="number-pad"
                      maxLength={2}
                    />
                    <Text style={styles.dateSeparator}>/</Text>
                    <TextInput
                      ref={monthInputRef}
                      style={styles_registro_venta.dateInput}
                      placeholder="MM"
                      value={dateParts.month}
                      editable={isDateEditable}
                      onChangeText={(text) =>
                        handleDatePartChange("month", text)
                      }
                      keyboardType="number-pad"
                      maxLength={2}
                    />
                    <Text style={styles.dateSeparator}>/</Text>
                    <TextInput
                      ref={yearInputRef}
                      style={[styles_registro_venta.dateInput, { flex: 1.5 }]}
                      placeholder="AAAA"
                      value={dateParts.year}
                      editable={isDateEditable}
                      onChangeText={(text) =>
                        handleDatePartChange("year", text)
                      }
                      keyboardType="number-pad"
                      maxLength={4}
                    />
                  </View>
                </View>

                {/* Selector de Hora */}
                <View className="mb-4">
                  <View className="flex-row items-center mb-1">
                    <Text className="text-sm font-semibold text-slate-700">
                      Hora del Evento (Formato 24HH)
                    </Text>
                    <TouchableOpacity
                      onPress={() => setIsTimeEditable(!isTimeEditable)}
                      className="ml-2 p-1 rounded-full bg-slate-200"
                    >
                      <Svg
                        height="14"
                        viewBox="0 -960 960 960"
                        width="14"
                        fill="#475569"
                      >
                        <Path d="M200-200h56l345-345-56-56-345 345v56Zm572-403L602-771l56-56q23-23 56.5-23t56.5 23l56 56q23 23 23 56.5T849-602l-57 57Zm-58 59L290-120H120v-170l424-424 170 170Z" />
                      </Svg>
                    </TouchableOpacity>
                  </View>
                  <View
                    className={`flex-row items-center border border-slate-300 rounded-xl p-1 ${isTimeEditable ? "bg-white" : "bg-slate-100 opacity-70"}`}
                  >
                    <TextInput
                      className="flex-1 text-center text-base py-2"
                      placeholder="HH"
                      value={newEvent.hora}
                      editable={isTimeEditable}
                      onChangeText={(text) => {
                        // Solo permitir números
                        const numericValue = text.replace(/[^0-9]/g, "");
                        // Validar que esté entre 00 y 23
                        if (numericValue === "" || numericValue.length === 1) {
                          setNewEvent((prev) => ({
                            ...prev,
                            hora: numericValue,
                          }));
                        } else if (numericValue.length === 2) {
                          const hourValue = parseInt(numericValue, 10);
                          if (hourValue >= 0 && hourValue <= 23) {
                            setNewEvent((prev) => ({
                              ...prev,
                              hora: numericValue,
                            }));
                          }
                        }
                      }}
                      onBlur={() => {
                        // Agregar cero a la izquierda si es necesario
                        if (newEvent.hora.length === 1) {
                          setNewEvent((prev) => ({
                            ...prev,
                            hora: prev.hora.padStart(2, "0"),
                          }));
                        }
                      }}
                      keyboardType="number-pad"
                      maxLength={2}
                    />
                    <Text className="text-xl font-bold text-slate-400">:</Text>
                    <TextInput
                      className="flex-1 text-center text-base py-2"
                      placeholder="MM"
                      value={newEvent.minutos}
                      editable={isTimeEditable}
                      onChangeText={(text) => {
                        // Solo permitir números
                        const numericValue = text.replace(/[^0-9]/g, "");
                        // Validar que esté entre 00 y 59
                        if (numericValue === "" || numericValue.length === 1) {
                          setNewEvent((prev) => ({
                            ...prev,
                            minutos: numericValue,
                          }));
                        } else if (numericValue.length === 2) {
                          const minuteValue = parseInt(numericValue, 10);
                          if (minuteValue >= 0 && minuteValue <= 59) {
                            setNewEvent((prev) => ({
                              ...prev,
                              minutos: numericValue,
                            }));
                          }
                        }
                      }}
                      onBlur={() => {
                        // Agregar cero a la izquierda si es necesario
                        if (newEvent.minutos.length === 1) {
                          setNewEvent((prev) => ({
                            ...prev,
                            minutos: prev.minutos.padStart(2, "0"),
                          }));
                        }
                      }}
                      keyboardType="number-pad"
                      maxLength={2}
                    />
                  </View>
                </View>

                {/* Campo Descripción */}
                <LabeledInput
                  label="Descripción (Opcional)"
                  containerClassName="mb-4"
                >
                  <TextInput
                    placeholder="Detalles adicionales sobre el evento..."
                    className="border border-slate-300 rounded-xl px-4 py-3 text-slate-900 bg-white h-20"
                    style={{ textAlignVertical: "top" }}
                    multiline
                    value={newEvent.descripcion}
                    onChangeText={(text) =>
                      setNewEvent((prev) => ({
                        ...prev,
                        descripcion: text,
                      }))
                    }
                  />
                </LabeledInput>

                {/* Botones de Acción */}
                <View className="flex-row justify-end mt-4 gap-x-4">
                  <TouchableOpacity
                    onPress={handleCancelEvent}
                    className="bg-slate-200 px-5 py-3 rounded-lg"
                  >
                    <Text className="font-bold text-slate-600">Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSaveEvent}
                    disabled={!newEvent.nombre.trim()}
                    style={[
                      {
                        paddingHorizontal: 20,
                        paddingVertical: 12,
                        borderRadius: 8,
                      },
                      newEvent.nombre.trim()
                        ? {
                          backgroundColor: "#6366f1",
                          shadowColor: "#6366f1",
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: 0.3,
                          shadowRadius: 4,
                          elevation: 4,
                        }
                        : { backgroundColor: "#cbd5e1" },
                    ]}
                  >
                    <Text
                      style={{
                        fontWeight: "bold",
                        color: newEvent.nombre.trim() ? "#ffffff" : "#64748b",
                      }}
                    >
                      {editingEventId ? "Actualizar" : "Guardar Evento"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            ) : (
              // --- VISTA POR DEFECTO (LISTA DE EVENTOS O MENSAJE) ---

              <View className="flex-1 relative">
                {loading ? (
                  <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#6F09EA" />
                  </View>
                ) : (
                  <>
                    <View
                      className="flex-1"
                      style={{ opacity: isRefetching ? 0.5 : 1 }}
                    >
                      <ScrollView
                        className="flex-1"
                        contentContainerStyle={{
                          paddingBottom: 20,
                          flexGrow: 1,
                        }}
                        nestedScrollEnabled={true}
                        scrollEventThrottle={16}
                        refreshControl={
                          <RefreshControl
                            refreshing={isRefetching}
                            onRefresh={handleRefresh}
                            tintColor="#6F09EA"
                            colors={["#6F09EA"]}
                          />
                        }
                      >
                        {visibleEvents.length > 0 ? (
                          visibleEvents.map((evento, index) => (
                            <Pressable
                              key={evento.id_evento || index}
                              onPress={() => {
                                if (evento.tipo !== "egreso") {
                                  handleEditEvent(evento);
                                }
                              }}
                              android_ripple={{ color: "rgba(0,0,0,0.05)" }}
                              className={`p-4 mb-3 bg-slate-50 rounded-xl border-l-4 shadow-sm border-l-indigo-500 ${evento.tipo === "egreso"
                                  ? "border-amber-200"
                                  : "border-indigo-500"
                                }`}
                              style={{
                                borderWidth: 0,
                                borderLeftWidth: 4,
                                borderColor:
                                  evento.tipo === "egreso"
                                    ? "#fcd34d"
                                    : "#6366f1", // Amber-300 para egresos, Indigo-500 para normales
                                borderLeftColor: "#6366f1", // Siempre Indigo-500
                              }}
                            >
                              <View className="flex-row justify-between items-start">
                                <View className="flex-1">
                                  <Text className="font-bold text-base text-slate-800 mb-1">
                                    {evento.nombre_evento}
                                  </Text>
                                  <Text className="text-slate-600 text-sm mb-2 leading-relaxed">
                                    {evento.detalles_evento}
                                  </Text>
                                  <View className="flex-row items-center">
                                    {/* Icono dinámico según tipo */}
                                    {evento.tipo === "egreso" ? (
                                      <Svg
                                        height="14"
                                        width="14"
                                        viewBox="0 -960 960 960"
                                        fill="#f59e0b"
                                        className="mr-1"
                                      >
                                        <Path d="M440-120v-80h80v80h-80Zm0-320v-80h80v80h-80Zm0-320v-80h80v80h-80ZM200-200h56l345-345-56-56-345 345v56Zm572-403L602-771l56-56q23-23 56.5-23t56.5 23l56 56q23 23 23 56.5T849-602l-57 57Zm-58 59L290-120H120v-170l424-424 170 170Z" />
                                      </Svg>
                                    ) : (
                                      <Svg
                                        height="14"
                                        width="14"
                                        viewBox="0 -960 960 960"
                                        fill="#94a3b8"
                                        className="mr-1"
                                      >
                                        <Path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z" />
                                      </Svg>
                                    )}

                                    <Text
                                      className={`text-xs font-medium ${evento.tipo === "egreso" ? "text-amber-600" : "text-slate-500"}`}
                                    >
                                      {(() => {
                                        if (!evento.fechayhora_evento)
                                          return "";

                                        // Parsear el timestamp en formato local
                                        // Formato esperado: "YYYY-MM-DD HH:MM:SS"
                                        const timestampStr =
                                          evento.fechayhora_evento
                                            .replace("T", " ")
                                            .split(".")[0];
                                        const [datePart, timePart] =
                                          timestampStr.split(" ");
                                        const [year, month, day] = datePart
                                          .split("-")
                                          .map(Number);

                                        let hours = 0,
                                          minutes = 0;
                                        if (timePart) {
                                          const [h, m] = timePart
                                            .split(":")
                                            .map(Number);
                                          hours = h;
                                          minutes = m;
                                        }

                                        const dayStr = String(day).padStart(
                                          2,
                                          "0",
                                        );
                                        const monthStr = String(month).padStart(
                                          2,
                                          "0",
                                        );
                                        const hoursStr = String(hours).padStart(
                                          2,
                                          "0",
                                        );
                                        const minutesStr = String(
                                          minutes,
                                        ).padStart(2, "0");

                                        // Para egresos, solo mostramos fecha, no hora (ya que es ficticia)
                                        if (evento.tipo === "egreso") {
                                          return `${dayStr}/${monthStr}/${year} (Próximo pago)`;
                                        }
                                        return `${dayStr}/${monthStr}/${year} ${hoursStr}:${minutesStr}`;
                                      })()}
                                    </Text>
                                  </View>
                                </View>

                                {/* Botones de acción solo para eventos normales */}
                                {evento.tipo !== "egreso" && (
                                  <View className="flex-row items-center ml-2">
                                    <TouchableOpacity
                                      onPress={() => handleEditEvent(evento)}
                                      className="p-2 opacity-60"
                                    >
                                      <Svg
                                        height="20"
                                        viewBox="0 -960 960 960"
                                        width="20"
                                        fill="#64748b"
                                      >
                                        <Path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z" />
                                      </Svg>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                      onPress={() =>
                                        handleDeleteEvent(evento.id_evento)
                                      }
                                      className="p-2 ml-1 opacity-60"
                                    >
                                      <Svg
                                        height="20"
                                        viewBox="0 -960 960 960"
                                        width="20"
                                        fill="#64748b"
                                      >
                                        <Path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                                      </Svg>
                                    </TouchableOpacity>
                                  </View>
                                )}
                              </View>
                            </Pressable>
                          ))
                        ) : (
                          <View className="flex-1 justify-center items-center">
                            <Svg
                              height="60"
                              viewBox="0 -960 960 960"
                              width="60"
                              fill="#cbd5e1"
                            >
                              <Path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z" />
                            </Svg>
                            <Text className="text-slate-500 font-semibold mt-4 text-center">
                              No hay eventos registrados.
                            </Text>
                            <Text className="text-slate-400 text-sm mt-1 text-center">
                              Agrega un nuevo evento para comenzar.
                            </Text>
                          </View>
                        )}
                      </ScrollView>
                    </View>
                    {isRefetching && (
                      <View
                        style={StyleSheet.absoluteFill}
                        className="absolute inset-0 bg-white/50 flex items-center justify-center"
                      >
                        <ActivityIndicator size="large" color="#6F09EA" />
                      </View>
                    )}
                  </>
                )}
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};


const styles = StyleSheet.create({
  dateSeparator: {
    fontSize: 16,
    color: "#9ca3af",
  },
});

export default ScreenCalendario;
