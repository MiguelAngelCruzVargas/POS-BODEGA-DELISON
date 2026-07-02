import { supabase } from "./supabase";

export const APP_SETTING_KEYS = {
  bankDetails: "datos_bancarios",
  paymentContent: "payment_section_content",
};

export const DEFAULT_BANK_DETAILS = {
  banco: "",
  beneficiario: "",
  cuenta: "",
  clabe: "",
};

export const DEFAULT_PAYMENT_CONTENT = {
  headerTitle: "Datos Bancarios",
  headerSubtitle: "Realiza tu transferencia de forma segura",
  instructionsTitle: "Instrucciones de Pago",
  instructions: [
    "Realiza una transferencia SPEI o deposito al numero de cuenta o CLABE.",
    "Incluye tu nombre completo en la referencia o concepto de pago.",
    "Sube tu comprobante de transferencia para validacion rapida.",
  ],
  locationTitle: "Direccion",
  locationLines: [
    "Calle Juarez entre Av. Independencia y 5 de Mayo",
    "En altos de COMPUMAX",
    "Tuxtepec, Oaxaca - C.P. 68300",
  ],
  scheduleTitle: "Horario",
  scheduleDays: "Lunes a Sabado",
  scheduleHours: "9:00 AM - 7:00 PM",
  contactTitle: "Contacto",
  contactPhone: "287 151 5760",
  documentsTitle: "Documentacion Requerida",
  documentsSubtitle: "Para procesar tu pago",
  documents: [
    "Documento de identificacion oficial (INE, pasaporte)",
    "Comprobante de domicilio reciente",
    "Consultar sobre descuentos y promociones disponibles",
  ],
  supportBanner: "Nuestro personal te asistira en todo el proceso",
  routeTitle: "Como Llegar",
  routeSubtitle: "Encuentra nuestra ubicacion facilmente",
  mapTitle: "Mapa de Ubicacion",
  referenceTitle: "Foto de Referencia",
};

const mergeSetting = (defaults, value) => {
  if (!value || typeof value !== "object") {
    return { ...defaults };
  }

  return {
    ...defaults,
    ...value,
    instructions: Array.isArray(value.instructions)
      ? value.instructions
      : defaults.instructions,
    locationLines: Array.isArray(value.locationLines)
      ? value.locationLines
      : defaults.locationLines,
    documents: Array.isArray(value.documents)
      ? value.documents
      : defaults.documents,
  };
};

export const loadAppSetting = async (key, defaults) => {
  const { data, error } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!defaults) {
    return data?.value ?? null;
  }

  return mergeSetting(defaults, data?.value);
};

export const saveAppSetting = async (key, value) => {
  const { error } = await supabase.from("app_settings").upsert({ key, value });

  if (error) {
    throw error;
  }
};
