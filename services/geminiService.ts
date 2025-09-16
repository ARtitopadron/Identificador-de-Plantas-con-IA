import { GoogleGenAI, Type } from "@google/genai";
import type { PlantInfo } from '../types';

// No inicializar el cliente a nivel global para evitar que la app se bloquee al inicio.
let aiClient: GoogleGenAI | null = null;

const getClient = (): GoogleGenAI => {
    // Si ya existe una instancia, la reutilizamos.
    if (aiClient) {
        return aiClient;
    }

    const API_KEY = process.env.API_KEY;

    // La validación de la API Key se hace aquí, justo antes de usarse.
    if (!API_KEY) {
        // Este error será capturado por el manejador en el componente App.
        throw new Error("Error de configuración: La clave de la API de Google (API_KEY) no está disponible.");
    }
    
    // Creamos la instancia y la guardamos.
    aiClient = new GoogleGenAI({ apiKey: API_KEY });
    return aiClient;
};

function fileToGenerativePart(file: File) {
  return new Promise<{ mimeType: string; data: string }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error("No se pudo leer el archivo como cadena base64."));
      }
      const base64String = reader.result.split(',')[1];
      resolve({
        mimeType: file.type,
        data: base64String,
      });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

export async function identifyPlantFromImage(imageFile: File): Promise<PlantInfo> {
  try {
    const ai = getClient(); // Obtener o inicializar el cliente solo cuando sea necesario.

    const imagePart = await fileToGenerativePart(imageFile);
    
    const prompt = "Identifica la planta en esta imagen. Proporciona su nombre común, nombre científico, una breve descripción y una guía de cuidados muy detallada. La guía debe cubrir: riego, luz solar, tipo de suelo, fertilizante (incluyendo recomendaciones y frecuencia), ejemplos de marcas de fertilizantes, nivel de humedad ideal y consejos, temperatura óptima, instrucciones de poda y limpieza de hojas, plagas y enfermedades comunes, ejemplos de marcas y productos para combatir plagas, y métodos de propagación. Responde estrictamente en formato JSON según el esquema proporcionado.";

    const schema = {
      type: Type.OBJECT,
      properties: {
        commonName: { type: Type.STRING, description: "El nombre común de la planta." },
        scientificName: { type: Type.STRING, description: "El nombre científico de la planta." },
        description: { type: Type.STRING, description: "Una descripción breve e interesante de la planta." },
        care: {
          type: Type.OBJECT,
          properties: {
            watering: { type: Type.STRING, description: "Requisitos y frecuencia de riego." },
            sunlight: { type: Type.STRING, description: "Requisitos de luz solar (p. ej., sol directo, sombra parcial)." },
            soil: { type: Type.STRING, description: "Tipo de suelo y pH recomendados." },
            fertilizer: { type: Type.STRING, description: "Recomendaciones y calendario de fertilización." },
            fertilizerBrandExamples: { type: Type.STRING, description: "Ejemplos de marcas comerciales o tipos de fertilizantes recomendados." },
            humidity: { type: Type.STRING, description: "Nivel de humedad preferido (e.g., alta, media, baja) y consejos prácticos como rociar las hojas." },
            temperature: { type: Type.STRING, description: "Rango de temperatura ideal y sensibilidad al frío o cambios bruscos." },
            pruning: { type: Type.STRING, description: "Instrucciones sobre cuándo y cómo podar la planta para un crecimiento saludable." },
            leafCleaning: { type: Type.STRING, description: "Consejos para limpiar el polvo de las hojas y mejorar la fotosíntesis." },
            pestsAndDiseases: { type: Type.STRING, description: "Plagas y enfermedades más comunes que afectan a la planta y cómo identificarlas y tratarlas." },
            pestControlBrandExamples: { type: Type.STRING, description: "Ejemplos de marcas comerciales o métodos específicos para combatir las plagas y enfermedades mencionadas." },
            propagation: { type: Type.STRING, description: "Métodos sencillos para propagar o reproducir la planta." },
          },
          required: ['watering', 'sunlight', 'soil', 'fertilizer', 'fertilizerBrandExamples', 'humidity', 'temperature', 'pruning', 'leafCleaning', 'pestsAndDiseases', 'pestControlBrandExamples', 'propagation']
        },
      },
      required: ['commonName', 'scientificName', 'description', 'care']
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
          parts: [
              { inlineData: imagePart },
              { text: prompt }
          ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const jsonText = response.text.trim();
    const plantData = JSON.parse(jsonText);
    
    return plantData as PlantInfo;

  } catch (error) {
    console.error("Error al identificar la planta:", error);
    if (error instanceof Error && error.message.includes("API")) {
      throw error;
    }
    throw new Error("No se pudo identificar la planta. La IA no la reconoció o hubo un error de red.");
  }
}