
export interface PlantCare {
  watering: string;
  sunlight: string;
  soil: string;
  fertilizer: string;
  fertilizerBrandExamples: string;
  humidity: string;
  temperature: string;
  pruning: string;
  leafCleaning: string;
  pestsAndDiseases: string;
  pestControlBrandExamples: string;
  propagation: string;
}

export interface PlantInfo {
  commonName: string;
  scientificName: string;
  description: string;
  care: PlantCare;
}