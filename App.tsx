
import React, { useState, useCallback, useEffect } from 'react';
// Note: ImageUploader.tsx now exports CameraView to avoid changing the file structure.
import CameraView from './components/ImageUploader';
import PlantInfoCard from './components/PlantInfoCard';
import Spinner from './components/Spinner';
import { identifyPlantFromImage } from './services/geminiService';
import type { PlantInfo } from './types';

const CameraIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-7 sm:h-7" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
  </svg>
);

const PrintIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm7-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
    </svg>
);

const ShareIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 112.632-3.001M11.316 8.658a3 3 0 01-2.632 3.001m2.632-3.001l4.04-2.296a3 3 0 111.232 2.148l-4.042 2.296m0 0a3 3 0 11-1.232-2.148" />
    </svg>
);

type View = 'initial' | 'camera' | 'preview' | 'loading' | 'result';

const App: React.FC = () => {
    const [view, setView] = useState<View>('initial');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [plantInfo, setPlantInfo] = useState<PlantInfo | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showCopiedMessage, setShowCopiedMessage] = useState(false);

    // Registra el Service Worker para habilitar la funcionalidad PWA.
    useEffect(() => {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                    .then(registration => {
                        console.log('Service Worker registrado con éxito:', registration.scope);
                    })
                    .catch(error => {
                        console.log('Error al registrar el Service Worker:', error);
                    });
            });
        }
    }, []); // El array vacío asegura que esto se ejecute solo una vez.

    const handleCapture = useCallback((file: File) => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setImageFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setView('preview');
        setError(null);
    }, [previewUrl]);

    const handleIdentify = async () => {
        if (!imageFile) {
            setError("Algo salió mal, no se capturó ninguna imagen.");
            setView('initial');
            return;
        }
        setView('loading');
        setError(null);
        setPlantInfo(null);

        try {
            const result = await identifyPlantFromImage(imageFile);
            setPlantInfo(result);
            setView('result');
        } catch (err: any) {
            setError(err.message || "Ocurrió un error desconocido.");
            setView('preview'); // Go back to preview on error to allow retry
        }
    };
    
    const handleReset = useCallback((retake: boolean = false) => {
        setImageFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
        setPlantInfo(null);
        setError(null);
        setView(retake ? 'camera' : 'initial');
    }, [previewUrl]);

    const handlePrint = () => {
        window.print();
    };
    
    const handleShare = async () => {
        if (!plantInfo) return;
    
        const shareData = {
          title: `Guía de cuidados para ${plantInfo.commonName}`,
          text: `¡Mira esta guía de cuidados para ${plantInfo.commonName} que encontré con esta app!\n\n${plantInfo.description}`,
          url: window.location.href,
        };
    
        if (navigator.share) {
          try {
            await navigator.share(shareData);
          } catch (err) {
            console.error("Error al compartir:", err);
          }
        } else {
          // Fallback para navegadores que no soportan la API de compartir
          const fallbackText = `Guía de cuidados para ${plantInfo.commonName}\n\n${plantInfo.description}\n\nRiego: ${plantInfo.care.watering}\nLuz: ${plantInfo.care.sunlight}\nSuelo: ${plantInfo.care.soil}`;
          try {
            await navigator.clipboard.writeText(fallbackText);
            setShowCopiedMessage(true);
            setTimeout(() => setShowCopiedMessage(false), 2500);
          } catch (err) {
            console.error("Error al copiar al portapapeles:", err);
            alert("No se pudo copiar la información. Intenta hacerlo manualmente.");
          }
        }
    };
    
    const renderContent = () => {
        switch (view) {
            case 'initial':
                return (
                    <button
                        onClick={() => setView('camera')}
                        className="btn-3d btn-3d-green text-white font-bold py-3 px-6 sm:py-4 sm:px-8 rounded-full text-lg sm:text-xl flex items-center space-x-2 sm:space-x-3 animate-fade-in"
                        aria-label="Iniciar cámara para escanear planta"
                    >
                         <CameraIcon />
                        <span>Escanear Planta</span>
                    </button>
                );
            case 'camera':
                return <CameraView onCapture={handleCapture} onClose={() => handleReset(false)} />;
            
            case 'preview':
                return (
                    <div className="w-full flex flex-col items-center space-y-6">
                        {previewUrl && 
                            <div className="w-full max-w-lg bg-white p-4 rounded-xl shadow-lg animate-fade-in">
                                <img src={previewUrl} alt="Vista previa de la planta" className="rounded-lg w-full h-auto object-cover" style={{maxHeight: '60vh'}} />
                            </div>
                        }
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative w-full max-w-lg text-center mt-4 animate-fade-in" role="alert">
                                <strong className="font-bold">¡Oh, no! </strong>
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}
                        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs sm:max-w-md animate-fade-in" style={{ animationDelay: '100ms' }}>
                            <button
                                onClick={() => handleReset(true)}
                                className="w-full flex items-center justify-center btn-3d btn-3d-gray font-bold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                            >
                                Repetir Foto
                            </button>
                            <button
                                onClick={handleIdentify}
                                className="w-full flex items-center justify-center btn-3d btn-3d-green text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                            >
                                Identificar Planta
                            </button>
                        </div>
                    </div>
                );

            case 'result':
                return (
                    <div className="w-full flex flex-col items-center space-y-4">
                        {plantInfo && <PlantInfoCard plant={plantInfo} />}
                        
                        <div className="no-print flex items-center gap-6 mt-4 animate-fade-in" style={{ animationDelay: '600ms' }}>
                            <button 
                                onClick={handlePrint} 
                                className="flex flex-col items-center text-gray-600 hover:text-green-700 transition-colors"
                                aria-label="Imprimir guía de cuidados"
                            >
                                <PrintIcon />
                                <span className="text-xs mt-1">Imprimir</span>
                            </button>
                            <button 
                                onClick={handleShare} 
                                className="flex flex-col items-center text-gray-600 hover:text-green-700 transition-colors"
                                aria-label="Compartir guía de cuidados"
                            >
                                <ShareIcon />
                                <span className="text-xs mt-1">Compartir</span>
                            </button>
                        </div>

                        {showCopiedMessage && <div className="no-print text-sm text-green-700 bg-green-100 px-3 py-1 rounded-md animate-fade-in">¡Información copiada al portapapeles!</div>}

                        <button
                            onClick={() => handleReset(false)}
                            className="no-print mt-4 btn-3d btn-3d-green text-white font-bold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 animate-fade-in"
                            style={{ animationDelay: '700ms' }}
                        >
                            Escanear Otra Planta
                        </button>
                    </div>
                );
            case 'loading':
                 return (
                     <div className="flex flex-col items-center space-y-4 text-green-700 animate-fade-in">
                        <Spinner size="12" />
                        <p className="text-lg">Identificando tu planta...</p>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-green-100 text-gray-800 font-sans p-4 flex flex-col">
            <main className="flex-grow w-full max-w-4xl mx-auto flex flex-col items-center justify-center space-y-6">
                <header className="text-center w-full no-print">
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-green-900 tracking-tight text-3d-effect">Identificador de Plantas con IA</h1>
                    <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-lg mx-auto">
                        Usa tu cámara para identificar plantas, árboles, flores y obtener su guía de cuidados.
                    </p>
                </header>
                
                {renderContent()}
            </main>
             <footer className="text-center text-gray-500 text-xs sm:text-sm mt-8 sm:mt-12 pt-4 no-print">
                  <p>
                    Desarrollado con{' '}
                    <a 
                        href="https://www.linkedin.com/in/jorgealvaropadron/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="font-bold text-green-700 hover:underline"
                    >
                        Jorge Tito Padrón
                    </a> 
                    {' '}y{' '}
                    <a
                        href="https://gemini.google.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-green-700 hover:underline"
                    >
                        Google Gemini
                    </a>
                    . La identificación de plantas puede no ser 100% precisa.
                  </p>
             </footer>
        </div>
    );
};

export default App;