import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { useFocusEffect } from "@react-navigation/native";
import { supabase } from "../../lib/supabase";
import TablaCursos from "./TablaCursos";

const ScreenCursos = () => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // --- Estados para el modal de edición ---
  const [isSaving, setIsSaving] = useState(false);

  // --- Estados para el modal de AGREGAR ---
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [newCurso, setNewCurso] = useState({
    nombre_curso: "",
    costo_curso: "",
  });

  const currencyFormatter = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  });

  // Función para convertir el string formateado de vuelta a un número
  const unformatCurrency = (formattedValue) =>
    parseFloat(String(formattedValue).replace(/[^0-9.-]+/g, "")) || 0;

  // Estado para guardar los datos originales al editar
  const [originalCursoData, setOriginalCursoData] = useState("");

  const handleCancelAdd = () => {
    let hasChanges = false;

    if (originalCursoData) {
      // Modo Edición: Comparamos el estado actual con el original.
      // Normalizamos los valores para una comparación más precisa.
      const currentNombre = newCurso.nombre_curso.trim();
      const originalNombre = originalCursoData.nombre_curso.trim();

      // Comparamos los costos como números para evitar problemas de tipo (string vs number)
      const currentCosto = Number(newCurso.costo_curso) || 0;
      const originalCosto = Number(originalCursoData.costo_curso) || 0;

      hasChanges =
        currentNombre !== originalNombre || currentCosto !== originalCosto;
    } else {
      // Modo Agregar: Comprobamos si se ha introducido algún dato.
      hasChanges =
        newCurso.nombre_curso.trim() !== "" ||
        newCurso.costo_curso.trim() !== "";
    }

    if (hasChanges) {
      Alert.alert(
        "¿Descartar curso?",
        "Si cancelas, los datos que ingresaste se perderán. ¿Estás seguro?",
        [
          { text: "Continuar editando", style: "cancel" },
          {
            text: "Sí, descartar",
            style: "destructive",
            onPress: () => setAddModalVisible(false), // Cierra el modal si el usuario confirma
          },
        ],
      );
    } else {
      // Si no hay cambios, simplemente cierra el modal sin preguntar.
      setAddModalVisible(false);
    }
  };

  const handleOpenAddModal = () => {
    setOriginalCursoData(null); // No hay datos originales en modo agregar
    setNewCurso({ nombre_curso: "", costo_curso: "" }); // Resetea el formulario
    setAddModalVisible(true);
  };
  const handleOpenEditModal = (curso) => {
    // 1. Cargar los datos del curso a editar en el estado del formulario.
    //    Aseguramos que el costo sea un string para el input.
    setNewCurso({ ...curso, costo_curso: String(curso.costo_curso || "") });
    // Guardamos una copia de los datos originales para comparar después.
    setOriginalCursoData({
      ...curso,
      costo_curso: String(curso.costo_curso || ""),
    });
    // 2. Abrir el mismo formulario que se usa para agregar.
    setAddModalVisible(true);
  };

  const handleRefresh = async () => {
    // Si ya está cargando, no hacemos nada
    if (isRefetching || loading) return;

    setIsRefetching(true);
    const { data, error } = await supabase
      .from("cursos")
      .select("*")
      .order("id_curso", { ascending: false });
    if (!error && data) {
      setCursos(data);
    }
    // Pequeño delay para que la animación del ícono sea perceptible
    setTimeout(() => setIsRefetching(false), 300);
  };

  useFocusEffect(
    useCallback(() => {
      const fetchCursos = async () => {
        // Usamos isRefetching para la carga en foco, y loading para la carga inicial
        if (cursos.length > 0) {
          setIsRefetching(true);
        } else {
          setLoading(true);
        }

        const { data, error } = await supabase
          .from("cursos")
          .select("*")
          .order("id_curso", { ascending: false });
        if (!error && data) {
          setCursos(data);
        }
        setIsRefetching(false);
        setLoading(false);
      };
      fetchCursos();
    }, []), // El array vacío asegura que la función de fetch no se recree en cada render
  );

  const handleDelete = (id_curso) => {
    Alert.alert(
      "Confirmar eliminación",
      "¿Estás seguro de que quieres eliminar este curso? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("cursos")
              .delete()
              .eq("id_curso", id_curso);
            if (error) {
              Alert.alert("Error", "No se pudo eliminar el curso.");
              console.error("Error deleting course:", error);
            } else {
              // En lugar de solo actualizar el estado local, recargamos los datos.
              handleRefresh();
            }
          },
        },
      ],
    );
  };

  const handleAddCurso = async () => {
    if (!newCurso.nombre_curso || !newCurso.costo_curso) {
      Alert.alert(
        "Campos incompletos",
        "Por favor, completa el nombre y el precio del curso.",
      );
      return;
    }
    setIsSaving(true);

    const payload = {
      nombre_curso: newCurso.nombre_curso,
      costo_curso: unformatCurrency(newCurso.costo_curso),
    };

    let result;
    // Si el curso tiene un ID, es una actualización (UPDATE).
    if (newCurso.id_curso) {
      result = await supabase
        .from("cursos")
        .update(payload)
        .eq("id_curso", newCurso.id_curso);
    } else {
      // Si no tiene ID, es una inserción (INSERT).
      // Dejamos que Supabase genere el ID.
      result = await supabase.from("cursos").insert(payload);
    }

    const { error } = result;
    setIsSaving(false);

    if (error) {
      const action = newCurso.id_curso ? "actualizar" : "crear";
      Alert.alert("Error", `No se pudo ${action} el curso.`);
      console.error(`Error al ${action} el curso:`, error);
    } else {
      handleRefresh(); // Recargamos la lista para ver los cambios.
      setAddModalVisible(false);
      setNewCurso({ nombre_curso: "", costo_curso: "" });
    }
  };

  return (
    <TouchableWithoutFeedback
      onPress={Platform.OS === "web" ? "" : Keyboard.dismiss}
      accessible={false}
    >
      <View style={{ flex: 1 }}>
        <View style={styles_screenCursos.container}>
          <View style={styles_screenCursos.headerRow}>
            <View style={styles_screenCursos.searchBarWrapper}>
              <Svg
                height="20"
                viewBox="0 -960 960 960"
                width="20"
                fill="#9ca3af"
              >
                <Path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" />
              </Svg>
              <TextInput
                placeholder="Buscar por nombre o precio"
                value={searchTerm}
                onChangeText={setSearchTerm}
                style={styles_screenCursos.searchInput}
              />
            </View>
            <View style={styles_screenCursos.actionRow}>
              <TouchableOpacity
                onPress={handleOpenAddModal}
                style={styles_screenCursos.addButton}
              >
                <Svg
                  height="18"
                  viewBox="0 -960 960 960"
                  width="18"
                  fill="#ffffff"
                >
                  <Path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
                </Svg>
                <Text style={styles_screenCursos.addButtonText}>Agregar Curso</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TablaCursos
            data={cursos}
            loading={loading}
            query={searchTerm}
            isRefetching={isRefetching}
            onEdit={handleOpenEditModal}
            onDelete={handleDelete}
            onRefresh={handleRefresh}
          />
          {isAddModalVisible && (
            <AddCursoForm
              visible={isAddModalVisible}
              onClose={handleCancelAdd}
              onSave={handleAddCurso}
              isSaving={isSaving}
              newCurso={newCurso}
              setNewCurso={setNewCurso}
            />
          )}
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};


const styles_screenCursos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  searchBarWrapper: {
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
  },
  actionRow: {
    flexDirection: "row",
  },
  addButton: {
    backgroundColor: "#4f46e5",
    padding: 8,
    borderRadius: 9999,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    shadowColor: "#4f46e5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  addButtonText: {
    color: "white",
    fontWeight: "bold",
    marginLeft: 8,
  },
});

export default ScreenCursos;
