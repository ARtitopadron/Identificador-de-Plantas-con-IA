import React from 'react';
import type { PlantInfo } from '../types';

// --- Iconos ---
const SunlightIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
const WaterIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" /></svg>;
const SoilIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-12v4m-2-2h4m-2 10.5V17m0 0a2.5 2.5 0 100-5 2.5 2.5 0 000 5zm-2.5 2.5h5m-5 0v-2.5m5 0V17" /></svg>;
const FertilizerIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-lime-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.121 15.536c-1.171 1.952-3.07 1.952-4.242 0-1.172-1.953-1.172-5.119 0-7.072 1.171-1.952 3.07-1.952 4.242 0 1.172 1.953 1.172 5.119 0 7.072zM12 12h.01" /></svg>;
const TempIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16V4a1 1 0 00-1-1h-2a1 1 0 00-1 1v12a5 5 0 005 5h1a1 1 0 001-1v-2a1 1 0 00-1-1h-2z" /></svg>;
const HumidityIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 14C3.34315 14 2 12.6569 2 11C2 9.34315 3.34315 8 5 8C5.34391 8 5.67918 8.04633 6 8.13251M14 6C14 4.34315 12.6569 3 11 3C9.34315 3 8 4.34315 8 6C8 7.65685 9.34315 9 11 9C12.6569 9 14 7.65685 14 6ZM19 18C17.3431 18 16 16.6569 16 15C16 13.3431 17.3431 12 19 12C20.6569 12 22 13.3431 22 15C22 16.6569 20.6569 18 19 18Z" /></svg>;
const PruningIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7.621 10.428l2.829-2.828-1.414-1.414-2.829 2.828a1 1 0 000 1.414l7.071 7.071a1 1 0 001.414 0l2.829-2.829-1.415-1.414-2.828 2.828-5.657-5.657z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12.728 7.272l-5.657 5.657" /></svg>;
const PestIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11.933 13.133a2 2 0 102.134-2.134 2 2 0 00-2.134 2.134zM12 2a10 10 0 100 20 10 10 0 000-20z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 11-8 0 4 4 0 018 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 14l-2 2" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 14l2 2" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 10l-2-2" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l2-2" /></svg>;
const PropagationIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.5 12.5a2.5 2.5 0 115 0 2.5 2.5 0 01-5 0zM15.5 12.5a2.5 2.5 0 115 0 2.5 2.5 0 01-5 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M6 15.5V18a2 2 0 002 2h8a2 2 0 002-2v-2.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 2v10" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l3-3 3 3" /></svg>;
const LeafCleanIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 19V5a2 2 0 012-2h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18" /></svg>;


// --- Componentes ---
interface CareDetailProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}
const CareDetail: React.FC<CareDetailProps> = ({ icon, title, description }) => (
    <div className="flex items-start space-x-4">
        <div className="flex-shrink-0 pt-1">{icon}</div>
        <div>
            <h4 className="font-semibold text-gray-800">{title}</h4>
            <p className="text-gray-600 text-sm whitespace-pre-wrap">{description}</p>
        </div>
    </div>
);

interface CareSectionProps {
    title: string;
    children: React.ReactNode;
}
const CareSection: React.FC<CareSectionProps> = ({ title, children }) => (
    <div className="border-t border-gray-200 pt-4 mt-6">
        <h3 className="text-xl font-semibold text-green-700 mb-4">{title}</h3>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);


const PlantInfoCard: React.FC<{ plant: PlantInfo }> = ({ plant }) => {
  const { care } = plant;

  const fertilizerDescription = `${care.fertilizer}${care.fertilizerBrandExamples ? `\n\nEjemplos de Marcas:\n${care.fertilizerBrandExamples}` : ''}`;
  const pestDescription = `${care.pestsAndDiseases}${care.pestControlBrandExamples ? `\n\nEjemplos de Productos y Métodos:\n${care.pestControlBrandExamples}` : ''}`;


  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden w-full max-w-lg mx-auto printable-card">
      <div className="p-6">
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-green-800">{plant.commonName}</h2>
            <p className="text-md text-gray-500 italic mb-4">{plant.scientificName}</p>
            <p className="text-gray-700 mb-6">{plant.description}</p>
        </div>
        
        <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
            <CareSection title="Guía de Cuidados Básicos">
                <CareDetail icon={<SunlightIcon />} title="Luz Solar" description={care.sunlight} />
                <CareDetail icon={<WaterIcon />} title="Riego" description={care.watering} />
                <CareDetail icon={<SoilIcon />} title="Suelo" description={care.soil} />
                <CareDetail icon={<FertilizerIcon />} title="Fertilizante" description={fertilizerDescription} />
            </CareSection>
        </div>

        <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
            <CareSection title="Ambiente Ideal">
                <CareDetail icon={<HumidityIcon />} title="Humedad" description={care.humidity} />
                <CareDetail icon={<TempIcon />} title="Temperatura" description={care.temperature} />
            </CareSection>
        </div>
        
        <div className="animate-fade-in" style={{ animationDelay: '300ms' }}>
            <CareSection title="Mantenimiento">
                <CareDetail icon={<PruningIcon />} title="Poda" description={care.pruning} />
                <CareDetail icon={<LeafCleanIcon />} title="Limpieza de Hojas" description={care.leafCleaning} />
            </CareSection>
        </div>

        <div className="animate-fade-in" style={{ animationDelay: '400ms' }}>
            <CareSection title="Plagas y Enfermedades">
                 <CareDetail icon={<PestIcon />} title="Plagas y Tratamientos" description={pestDescription} />
            </CareSection>
        </div>

        <div className="animate-fade-in" style={{ animationDelay: '500ms' }}>
            <CareSection title="Propagación">
                 <CareDetail icon={<PropagationIcon />} title="Cómo Reproducir" description={care.propagation} />
            </CareSection>
        </div>
      </div>
    </div>
  );
};

export default PlantInfoCard;