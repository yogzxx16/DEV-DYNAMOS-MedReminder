
import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, CheckCircle, Loader, RefreshCw } from 'lucide-react';

export default function CameraModal({ onClose, onVerify }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [image, setImage] = useState(null);
    const [step, setStep] = useState('camera'); // camera, analyzing, verified
    const [error, setError] = useState(null);

    useEffect(() => {
        startCamera();
        return () => stopCamera();
    }, []);

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' } // Prefer back camera on mobile
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Camera error:", err);
            setError("Unable to access camera. Please allow permissions.");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;

            // Set canvas dimensions to match video
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Draw
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Get Data URL
            const dataUrl = canvas.toDataURL('image/png');
            setImage(dataUrl);
            simulateAIAnalysis(dataUrl);
        }
    };

    const simulateAIAnalysis = (imgData) => {
        setStep('analyzing');
        stopCamera(); // Stop camera stream during analysis

        // Simulate API call / AI processing time (2-3 seconds)
        setTimeout(() => {
            // Mock successful verification
            setStep('verified');
            setTimeout(() => {
                onVerify(imgData); // Return result to parent
            }, 1500); // Show "Verified" success state for a moment
        }, 2500);
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.9)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            backdropFilter: 'blur(10px)'
        }}>
            <div className="glass-panel" style={{
                width: '90%',
                maxWidth: '500px',
                padding: '1.5rem',
                textAlign: 'center',
                position: 'relative',
                animation: 'scaleIn 0.3s ease-out'
            }}>
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        background: 'rgba(255,255,255,0.1)',
                        padding: '8px',
                        borderRadius: '50%',
                        zIndex: 10
                    }}
                >
                    <X color="white" size={24} />
                </button>

                {step === 'camera' && (
                    <>
                        <h2 style={{ marginBottom: '1rem', color: 'white' }}>Take Photo Evidence</h2>

                        {error ? (
                            <div style={{ padding: '2rem', color: 'var(--danger-color)' }}>{error}</div>
                        ) : (
                            <div style={{
                                position: 'relative',
                                width: '100%',
                                aspectRatio: '3/4',
                                background: '#000',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                marginBottom: '1.5rem'
                            }}>
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />

                                {/* AI Overlay/HUD Guidelines */}
                                <div style={{
                                    position: 'absolute',
                                    top: '10%',
                                    left: '10%',
                                    right: '10%',
                                    bottom: '10%',
                                    border: '2px dashed rgba(255,255,255,0.5)',
                                    borderRadius: '12px',
                                    pointerEvents: 'none'
                                }} />
                                <p style={{
                                    position: 'absolute',
                                    bottom: '1rem',
                                    left: 0,
                                    right: 0,
                                    color: 'rgba(255,255,255,0.8)',
                                    fontSize: '0.9rem'
                                }}>Align medicine in frame</p>
                            </div>
                        )}

                        <button
                            onClick={capturePhoto}
                            className="btn-primary"
                            disabled={!!error}
                            style={{
                                width: '72px',
                                height: '72px',
                                borderRadius: '50%',
                                padding: 0,
                                border: '4px solid rgba(255,255,255,0.3)',
                                background: 'var(--accent-color)',
                                boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)'
                            }}
                        >
                            <Camera size={32} />
                        </button>
                    </>
                )}

                {step === 'analyzing' && (
                    <div style={{ padding: '2rem 1rem' }}>
                        <div className="scanner-animation" style={{
                            width: '100%',
                            height: '4px',
                            background: 'linear-gradient(90deg, transparent, var(--accent-color), transparent)',
                            marginBottom: '2rem',
                            animation: 'scan 1.5s infinite linear'
                        }} />
                        <Loader className="spin" size={64} color="var(--accent-color)" style={{ marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Analyzing...</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>Verifying medication content</p>
                    </div>
                )}

                {step === 'verified' && (
                    <div style={{ padding: '2rem 1rem', animation: 'fadeIn 0.5s ease' }}>
                        <div style={{
                            display: 'inline-flex',
                            padding: '1.5rem',
                            borderRadius: '50%',
                            background: 'rgba(34, 197, 94, 0.2)',
                            marginBottom: '1.5rem'
                        }}>
                            <CheckCircle size={64} color="var(--success-color)" />
                        </div>
                        <h3 style={{ fontSize: '1.5rem', color: 'var(--success-color)', marginBottom: '0.5rem' }}>Verified!</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>Proof recorded successfully.</p>
                    </div>
                )}

                {/* Hidden Canvas for capture */}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>
        </div>
    );
}
