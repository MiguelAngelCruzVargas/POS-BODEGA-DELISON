import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { Dropdown } from "react-native-element-dropdown";
import { supabase } from "../../lib/supabase";

const RegistroEgreso = ({ egresoToEdit, onFormClose }) => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  // --- Lógica para los inputs de fecha segmentados ---
  const [isDateEditable, setIsDateEditable] = useState(false);
  const [dateParts, setDateParts] = useState(() => {
    const initialDate = egresoToEdit?.fecha_egreso
      ? new Date(egresoToEdit.fecha_egreso + "T00:00:00") // Asegurar que se interprete como local
      : new Date();
    return {
      day: String(initialDate.getDate()).padStart(2, "0"),
      month: String(initialDate.getMonth() + 1).padStart(2, "0"),
      year: initialDate.getFullYear().toString(),
    };
  });

  const monthInputRef = useRef(null);
  const yearInputRef = useRef(null);

  const handleDateBlur = (part) => {
    const value = dateParts[part];
    if (value && value.length === 1) {
      setDateParts((prev) => ({ ...prev, [part]: value.padStart(2, "0") }));
    }
  };
  const initialFormState = {
    id: null,
    nombre: "",
    descripcion: "",
    monto: "",
    fecha: (() => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    })(),
    es_recurrente: false,
  };

  const [form, setForm] = useState(() => {
    if (egresoToEdit) {
      // Mapear los nombres de la BD a los nombres del formulario
      return {
        id: egresoToEdit.id,
        nombre: egresoToEdit.nombre_egreso,
        descripcion: egresoToEdit.desc_egreso || "",
        monto: String(egresoToEdit.monto_egreso),
        fecha: egresoToEdit.fecha_egreso,
        es_recurrente: egresoToEdit.es_recurrente || false,
      };
    }
    return initialFormState;
  });
  const [formErrors, setFormErrors] = useState({ nombre: "" });

  const handleDatePartChange = (part, value) => {
    const numericValue = value.replace(/[^\d]/g, "");
    let newParts = { ...dateParts, [part]: numericValue };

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

  useEffect(() => {
    const { day, month, year } = dateParts;
    if (day.length === 2 && month.length === 2 && year.length === 4) {
      // Construir fecha en formato local sin conversión UTC
      const newDateString = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
      // Validar que la fecha sea válida
      const testDate = new Date(year, parseInt(month) - 1, parseInt(day));
      const isValidDate =
        testDate.getFullYear() === parseInt(year) &&
        testDate.getMonth() === parseInt(month) - 1 &&
        testDate.getDate() === parseInt(day);

      if (isValidDate && newDateString !== form.fecha) {
        setForm((prev) => ({ ...prev, fecha: newDateString }));
      }
    }
  }, [dateParts]);

  // --- Lógica para el slider de Monto ---
  const [liveMonto, setLiveMonto] = useState(
    Number(egresoToEdit?.monto_egreso) || 0,
  );
  const [maxSliderValue, setMaxSliderValue] = useState(
    Math.max(3000, Number(egresoToEdit?.monto_egreso) || 0),
  );

  const handleInputChange = (field, value) => {
    setForm({ ...form, [field]: value });
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleMontoChange = (value) => {
    setLiveMonto(value);
    handleInputChange("monto", String(value));
    const integerPart = Math.floor(value);
    if (integerPart > maxSliderValue) {
      setMaxSliderValue(integerPart);
    } else if (value === 0 && maxSliderValue !== 3000) {
      setMaxSliderValue(3000);
    }
  };

  const handleSave = async () => {
    if (!form.nombre.trim()) {
      setFormErrors({ nombre: "El nombre es requerido" });
      return;
    }

    try {
      const egresoPayload = {
        nombre_egreso: form.nombre,
        desc_egreso: form.descripcion || null,
        monto_egreso: Number(form.monto),
        fecha_egreso: form.fecha,
        es_recurrente: form.es_recurrente,
        estado: "pagado", // El primer registro siempre es pagado
      };

      if (form.id) {
        // Actualizar egreso existente
        const { error } = await supabase
          .from("egresos")
          .update(egresoPayload)
          .eq("id", form.id);

        if (error) throw error;
        Alert.alert("Éxito", "Egreso actualizado correctamente");
      } else {
        // Crear nuevo egreso
        const { data: nuevoEgreso, error } = await supabase
          .from("egresos")
          .insert([egresoPayload])
          .select()
          .single();

        if (error) throw error;

        // Si es recurrente, crear el siguiente mes como pendiente
        if (form.es_recurrente) {
          // Parsear la fecha desde el formato YYYY-MM-DD
          const [year, month, day] = form.fecha.split("-").map(Number);
          const siguienteFecha = new Date(year, month - 1, day);
          siguienteFecha.setMonth(siguienteFecha.getMonth() + 1);

          // Formatear la fecha en formato local
          const nextYear = siguienteFecha.getFullYear();
          const nextMonth = String(siguienteFecha.getMonth() + 1).padStart(
            2,
            "0",
          );
          const nextDay = String(siguienteFecha.getDate()).padStart(2, "0");
          const nextDateString = `${nextYear}-${nextMonth}-${nextDay}`;

          const egresoSiguiente = {
            nombre_egreso: form.nombre,
            desc_egreso: form.descripcion || null,
            monto_egreso: Number(form.monto),
            fecha_egreso: nextDateString,
            es_recurrente: true,
            estado: "pendiente",
          };

          const { error: errorSiguiente } = await supabase
            .from("egresos")
            .insert([egresoSiguiente]);

          if (errorSiguiente) {
            console.error("Error creando egreso siguiente:", errorSiguiente);
            // No lanzamos error aquí para no bloquear el guardado principal
          }
        }

        Alert.alert("Éxito", "Egreso registrado correctamente");
      }

      // Llamar a onFormClose para cerrar el formulario y recargar datos
      onFormClose(form, true);
    } catch (error) {
      console.error("Error guardando egreso:", error);
      Alert.alert(
        "Error",
        `Hubo un problema al guardar el egreso: ${error.message}`,
      );
    }
  };

  const handleCancel = () => {
    const originalData = egresoToEdit
      ? { ...egresoToEdit, monto: String(egresoToEdit.monto) }
      : initialFormState;
    if (!equal(form, originalData)) {
      Alert.alert(
        "Cambios sin guardar",
        "Tienes cambios sin guardar. ¿Deseas descartarlos?",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Descartar",
            style: "destructive",
            onPress: () => onFormClose(null, false),
          },
        ],
      );
    } else {
      onFormClose(null, false);
    }
  };

  return (
    <TouchableWithoutFeedback
      onPress={Platform.OS !== "web" ? Keyboard.dismiss : ""}
    >
      <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
        <View className="flex-1 bg-slate-50 p-[16] pb-[28]">
          <View className="max-w-6xl self-start">
            <TouchableOpacity
              onPress={handleCancel}
              className="flex-row items-center mb-4 opacity-80"
            >
              <Svg
                height="20"
                viewBox="0 -960 960 960"
                width="20"
                fill="#475569"
              >
                <Path d="M400-80 0-480l400-400 71 71-329 329 329 329-71 71Z" />
              </Svg>
              <Text className="text-slate-600 font-bold ml-1">
                Volver a la lista
              </Text>
            </TouchableOpacity>
            <Text className="text-slate-900 text-2xl font-extrabold">
              {egresoToEdit ? "Editar Egreso" : "Agregar Egreso"}
            </Text>
            <Text className="text-slate-600">
              Completa los campos para registrar un nuevo egreso.
            </Text>
          </View>

          <ScrollView
            id="form-egreso"
            className="flex-1 max-w-6xl self-center mt-4"
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            <View className="flex-row flex-wrap gap-4">
              <View style={[styles_finanzas.half, styles_finanzas.fullOnSmall]}>
                <LabeledInput
                  label="Nombre del Egreso"
                  error={formErrors.nombre}
                >
                  <TextInput
                    value={form.nombre}
                    onChangeText={(text) => handleInputChange("nombre", text)}
                    placeholder="Ej. Pago de servicio de luz"
                    placeholderTextColor="#9ca3af"
                    className={`border border-slate-300 rounded-xl px-4 py-3 text-slate-900 bg-white ${formErrors.nombre ? "border-red-500" : ""}`}
                  />
                </LabeledInput>
              </View>

              <View style={[styles_finanzas.half, styles_finanzas.fullOnSmall]}>
                <View className="flex-row items-center justify-between mb-2 bg-white p-3 rounded-xl border border-slate-200">
                  <Text className="text-slate-700 font-semibold">
                    ¿Es un egreso recurrente?
                  </Text>
                  <Switch
                    trackColor={{ false: "#e2e8f0", true: "#c7d2fe" }}
                    thumbColor={form.es_recurrente ? "#6366f1" : "#f1f5f9"}
                    ios_backgroundColor="#e2e8f0"
                    onValueChange={(value) =>
                      handleInputChange("es_recurrente", value)
                    }
                    value={form.es_recurrente}
                  />
                </View>
                {form.es_recurrente && (
                  <Text
                    className={`text-xs absolute ${isLandscape ? "-bottom-5" : "-bottom-8"} text-indigo-600 mb-2 px-1`}
                  >
                    Se creará automáticamente un egreso pendiente para el
                    próximo mes.
                  </Text>
                )}
              </View>

              <View style={{ width: "100%" }}>
                <LabeledInput label="Descripción (Opcional)">
                  <TextInput
                    value={form.descripcion}
                    onChangeText={(text) =>
                      handleInputChange("descripcion", text)
                    }
                    placeholder="Detalles adicionales sobre el egreso"
                    placeholderTextColor="#9ca3af"
                    multiline
                    numberOfLines={3}
                    className="border border-slate-300 rounded-xl px-4 py-3 text-slate-900 bg-white h-24"
                    style={{ textAlignVertical: "top" }}
                  />
                </LabeledInput>
              </View>

              <View style={{ width: "100%" }}>
                <View className="mb-4">
                  <View className="flex-row items-center mb-1">
                    <Text className="text-slate-700 text-xs font-semibold uppercase tracking-wide">
                      Fecha de Registro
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
                      onBlur={() => handleDateBlur("day")}
                      keyboardType="number-pad"
                      maxLength={2}
                    />
                    <Text style={styles_registro_venta.dateSeparator}>/</Text>
                    <TextInput
                      ref={monthInputRef}
                      style={styles_registro_venta.dateInput}
                      placeholder="MM"
                      value={dateParts.month}
                      editable={isDateEditable}
                      onChangeText={(text) =>
                        handleDatePartChange("month", text)
                      }
                      onBlur={() => handleDateBlur("month")}
                      keyboardType="number-pad"
                      maxLength={2}
                    />
                    <Text style={styles_registro_venta.dateSeparator}>/</Text>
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
              </View>

              <View style={{ width: "100%" }}>
                <LabeledInput label="Monto">
                  <View className="flex-row items-center">
                    <StepButton
                      type="decrement"
                      disabled={(Number(form.monto) || 0) <= 0}
                      onPress={() => {
                        const currentValue = Number(form.monto) || 0;
                        const integerPart = Math.floor(currentValue);
                        const decimalPart = currentValue - integerPart;
                        const newInteger = Math.max(0, integerPart - 50);
                        handleMontoChange(newInteger + decimalPart);
                      }}
                    />
                    <Slider
                      style={{ flex: 1, height: 40 }}
                      minimumValue={0}
                      maximumValue={maxSliderValue}
                      step={50}
                      value={Math.floor(liveMonto)}
                      onSlidingComplete={(sliderValue) => {
                        const currentValue = Number(form.monto) || 0;
                        const decimalPart =
                          currentValue - Math.floor(currentValue);
                        handleMontoChange(sliderValue + decimalPart);
                      }}
                      minimumTrackTintColor={"#6F09EA"}
                      maximumTrackTintColor="#d1d5db"
                      thumbTintColor={"#6F09EA"}
                    />
                    <CurrencyInput
                      value={form.monto}
                      onChangeText={(newValue) => {
                        handleMontoChange(Number(newValue) || 0);
                      }}
                    />
                    <StepButton
                      type="increment"
                      onPress={() => {
                        const currentValue = Number(form.monto) || 0;
                        const integerPart = Math.floor(currentValue);
                        const decimalPart = currentValue - integerPart;
                        handleMontoChange(integerPart + 50 + decimalPart);
                      }}
                    />
                  </View>
                  <ChipButtonGroup
                    chips={useMemo(() => {
                      const standardChips = new Set([
                        500, 1000, 1500, 2000, 2500, 3000,
                      ]);
                      if (maxSliderValue > 3000) {
                        for (let i = 3500; i <= maxSliderValue; i += 500) {
                          standardChips.add(i);
                        }
                      }
                      return Array.from(standardChips)
                        .sort((a, b) => a - b)
                        .map((v) => ({ label: `$${v}`, value: v }));
                    }, [maxSliderValue])}
                    selectedValue={Number(form.monto)}
                    onSelect={(value) => {
                      handleMontoChange(value);
                      setMaxSliderValue((currentMax) =>
                        Math.max(currentMax, value, 3000),
                      );
                    }}
                  />
                </LabeledInput>
              </View>
            </View>

            <View className="mt-3 flex-row justify-end gap-2">
              <Pressable
                onPress={handleCancel}
                className="px-4 py-3 rounded-xl border border-slate-300 bg-white"
                android_ripple={{ color: "rgba(0,0,0,0.06)" }}
              >
                <Text className="text-slate-700 font-semibold">Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={!form.nombre.trim() || Number(form.monto) <= 0}
                style={{
                  paddingHorizontal: 20,
                  paddingVertical: 12,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor:
                    form.nombre.trim() && Number(form.monto) > 0
                      ? "#6F09EA"
                      : "#cbd5e1",
                }}
                android_ripple={{ color: "rgba(255,255,255,0.15)" }}
              >
                <Text
                  style={{
                    fontWeight: "bold",
                    color:
                      form.nombre.trim() && Number(form.monto) > 0
                        ? "#ffffff"
                        : "#64748b",
                  }}
                >
                  Guardar
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};


export default RegistroEgreso;
