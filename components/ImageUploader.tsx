import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraViewProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

const ShutterIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18.75a6.75 6.75 0 100-13.5 6.75 6.75 0 000 13.5z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" />
    </svg>
);

// Note: This component provides a camera view, replacing the original ImageUploader functionality.
const CameraView: React.FC<CameraViewProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function startCamera() {
      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
        // Prioritize the rear camera
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.warn("No se pudo acceder a la cámara trasera, intentando con la predeterminada.", err);
        // Fallback to any available camera if the rear one fails
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setError(null); // Clear previous error if fallback succeeds
            }
        } catch (finalErr) {
            console.error("Error al acceder a cualquier cámara:", finalErr);
            setError("No se pudo acceder a la cámara. Por favor, revisa los permisos del dispositivo.");
        }
      }
    }

    startCamera();

    // Cleanup function to stop the stream when the component unmounts
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = useCallback(() => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'plant-capture.jpg', { type: 'image/jpeg' });
          onCapture(file);
        }
      }, 'image/jpeg', 0.95); // Use high quality JPEG
    }
  }, [onCapture]);
  
  if (error) {
    return (
        <div className="w-full max-w-lg mx-auto flex flex-col items-center justify-center p-8 bg-red-100 border-red-400 text-red-700 rounded-xl shadow-lg animate-fade-in">
            <p className="text-center font-semibold">{error}</p>
            <button onClick={onClose} className="mt-4 bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600">
                Cerrar
            </button>
        </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto relative animate-fade-in">
        <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-auto rounded-xl shadow-lg bg-black"
            aria-label="Vista de la cámara en directo"
        ></video>
        <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-center bg-gradient-to-t from-black/50 to-transparent">
             <button
                onClick={handleCapture}
                className="p-3 rounded-full bg-white/90 text-gray-800 hover:bg-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black/50 focus:ring-white shadow-lg"
                aria-label="Tomar foto"
            >
                <ShutterIcon />
            </button>
        </div>
        <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-black/50 text-white rounded-full p-2 hover:bg-black/75 transition-colors"
            aria-label="Cerrar cámara"
        >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
    </div>
  );
};

export default CameraView;