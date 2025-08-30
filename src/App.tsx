import React, { useState, useRef, useEffect } from 'react';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';
import './App.css';

function App() {
  const [url, setUrl] = useState('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const qrCodeRef = useRef<HTMLDivElement>(null);

  const generateQRCode = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      setError('Please enter a valid URL (e.g., https://example.com)');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const qrCodeDataUrl = await QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      setQrCodeDataUrl(qrCodeDataUrl);
    } catch (err) {
      setError('Failed to generate QR code');
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadQRCode = async () => {
    if (!qrCodeRef.current || !qrCodeDataUrl) return;

    try {
      const canvas = await html2canvas(qrCodeRef.current, {
        backgroundColor: '#ffffff',
        scale: 2
      });
      
      const link = document.createElement('a');
      link.download = `qr-code-${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (err) {
      console.error('Failed to download QR code:', err);
    }
  };

  const shareQRCode = async () => {
    if (!qrCodeDataUrl) return;

    try {
      if (navigator.share) {
        // Convert data URL to blob for sharing
        const response = await fetch(qrCodeDataUrl);
        const blob = await response.blob();
        const file = new File([blob], 'qr-code.png', { type: 'image/png' });
        
        await navigator.share({
          title: 'QR Code',
          text: `QR Code for: ${url}`,
          files: [file]
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(url);
        alert('URL copied to clipboard!');
      }
    } catch (err) {
      console.error('Failed to share:', err);
      // Fallback: copy URL to clipboard
      try {
        await navigator.clipboard.writeText(url);
        alert('URL copied to clipboard!');
      } catch (clipboardErr) {
        console.error('Failed to copy to clipboard:', clipboardErr);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      generateQRCode();
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>QR Code Generator</h1>
        <p>Generate QR codes from any URL and download or share them</p>
      </header>

      <main className="App-main">
        <div className="input-section">
          <div className="url-input-container">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter a URL (e.g., https://example.com)"
              className="url-input"
            />
            <button
              onClick={generateQRCode}
              disabled={isGenerating}
              className="generate-btn"
            >
              {isGenerating ? 'Generating...' : 'Generate QR Code'}
            </button>
          </div>
          
          {error && <p className="error-message">{error}</p>}
        </div>

        {qrCodeDataUrl && (
          <div className="qr-section">
            <div ref={qrCodeRef} className="qr-code-container">
              <img src={qrCodeDataUrl} alt="Generated QR Code" className="qr-code" />
              <p className="qr-url">{url}</p>
            </div>
            
            <div className="action-buttons">
              <button onClick={downloadQRCode} className="action-btn download-btn">
                📥 Download QR Code
              </button>
              <button onClick={shareQRCode} className="action-btn share-btn">
                📤 Share QR Code
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="App-footer">
        <p>Made with ❤️ using React + TypeScript + Vite</p>
      </footer>
    </div>
  );
}

export default App;
